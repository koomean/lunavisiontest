import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {steps} from '../src/steps.js'
import {reference} from '../src/reference.js'
import {steps as englishSteps} from '../src/steps.en.js'
import {reference as englishReference} from '../src/reference.en.js'

assert.equal(steps.length, 13)
assert.equal(new Set(steps.map(step => step.id)).size, steps.length)
assert.equal(reference.length, 5)
for (const step of steps) {
  assert.equal(step.beats.length, 3, step.id)
  assert.ok(reference.some(topic => topic.id === step.ref), step.id)
}
const survey = reference.find(topic => topic.id === 'survey')
assert.deepEqual(survey.sections.map(section => section.bullets.length), [5, 17, 5, 4])

// The same URL, camera targets and source pages must work in either language.
function lessonStructure({id, pages, ref, beats}) {
  return {id, pages, ref, targets: beats.map(beat => beat[2])}
}
function topicStructure({id, sections}) {
  return {id, sections: sections.map(({pages, bullets = []}) => [pages, bullets.length])}
}
assert.deepEqual(englishSteps.map(lessonStructure), steps.map(lessonStructure))
assert.deepEqual(englishReference.map(topicStructure), reference.map(topicStructure))

let browser, server
try {
  let url = process.env.BASE_URL
  if (!url) {
    server = await createServer({
      root: fileURLToPath(new URL('../', import.meta.url)),
      server: {host: '127.0.0.1', port: 0, strictPort: true},
      logLevel: 'error'
    })
    await server.listen()
    url = server.resolvedUrls.local[0]
  }
  browser = await chromium.launch({
    channel: 'chrome', headless: true,
    args: ['--enable-unsafe-swiftshader']
  })
  const errors = []
  async function newPage(locale, colorScheme, viewport = {width: 390, height: 844}) {
    const tab = await browser.newPage({locale, colorScheme, viewport})
    tab.setDefaultTimeout(15000)
    tab.on('pageerror', error => errors.push(locale + ' ' + error.message))
    return tab
  }
  const page = await newPage('th-TH', 'light', {width: 1440, height: 960})
  const click = selector => page.locator(selector).click()
  const modal = page.locator('#modal')
  const pressed = (selector, value) => page.waitForFunction(
    ([selector, expected]) => document.querySelector(selector)?.getAttribute('aria-pressed') === expected,
    [selector, String(value)]
  )
  async function expectStep({id, title}, tab = page) {
    await tab.waitForFunction(([id, title]) =>
      location.hash === '#' + id && document.querySelector('#title')?.textContent.trim() === title,
      [id, title]
    )
  }
  async function expectDisplay(tab, language, theme) {
    await tab.waitForFunction(([language, theme]) =>
      document.documentElement.lang === language && document.documentElement.dataset.theme === theme,
      [language, theme]
    )
  }
  async function openModal(button) {
    await click(button)
    await modal.waitFor({state: 'visible'})
    assert.ok((await page.locator('#body').innerText()).trim())
  }
  async function closeModal() {
    await page.keyboard.press('Escape')
    await modal.waitFor({state: 'hidden'})
  }
  async function fitsMobile(tab = page) {
    await tab.evaluate(() => document.fonts.ready)
    const width = await tab.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(width <= tab.viewportSize().width + 1, 'Unexpected horizontal page overflow at ' + new URL(tab.url()).hash)
  }

  const entry = new URL(url)
  entry.hash = 'room'
  await page.goto(entry.href, {waitUntil: 'domcontentloaded'})
  await expectStep(steps[0])
  await expectDisplay(page, 'th', 'light')
  await page.locator('#world canvas').waitFor({state: 'visible', timeout: 30000})
  await click('#above')
  await pressed('#above', true)
  await pressed('#perspective', false)
  await click('#perspective')
  await pressed('#perspective', true)
  await pressed('#above', false)

  const viewer = page.locator('#viewer')
  const initial = await viewer.boundingBox()
  await click('#expand')
  await page.waitForFunction(width => document.querySelector('#viewer').getBoundingClientRect().width > width + 40, initial.width)
  await page.keyboard.press('Escape')
  await page.waitForFunction(width => Math.abs(document.querySelector('#viewer').getBoundingClientRect().width - width) < 2, initial.width)

  await click('#play')
  await pressed('#play', true)
  await click('#play')
  await pressed('#play', false)
  await click('#play')
  await pressed('#play', true)
  for (const step of steps.slice(1)) {
    await click('#next')
    await expectStep(step)
    await pressed('#play', false)
  }
  for (const step of steps.slice(0, -1).reverse()) {
    await click('#prev')
    await expectStep(step)
  }

  await openModal('#all')
  const choices = page.locator('#body button')
  assert.equal(await choices.count(), steps.length)
  await choices.nth(2).click()
  await modal.waitFor({state: 'hidden'})
  await expectStep(steps[2])
  await openModal('#guide')
  const tabs = page.locator('#tabs button')
  assert.equal(await tabs.count(), reference.length)
  await tabs.last().click()
  assert.equal(await page.locator('#body li').count(), 31)
  await closeModal()
  await openModal('#help')
  await closeModal()

  await page.setViewportSize({width: 390, height: 844})
  await page.reload({waitUntil: 'domcontentloaded'})
  await expectStep(steps[2])
  await fitsMobile()
  await openModal('#guide')
  await tabs.last().click()
  await fitsMobile()
  await closeModal()
  for (const step of [steps[1], steps[0]]) {
    await click('#prev')
    await expectStep(step)
    await fitsMobile()
  }
  for (const step of steps.slice(1)) {
    await click('#next')
    await expectStep(step)
    await fitsMobile()
  }
  await page.close()

  // A fresh English device opens a deep link in its preferred colour scheme.
  const en = await newPage('en-US', 'dark')
  entry.hash = 'reading'
  const reading = englishSteps.findIndex(s => s.id === 'reading')
  await en.goto(entry.href, {waitUntil: 'domcontentloaded'})
  await expectStep(englishSteps[reading], en)
  await expectDisplay(en, 'en', 'dark')
  await en.locator('#world canvas').waitFor({state: 'visible', timeout: 30000})
  const lang = en.locator('#language'), theme = en.locator('#theme')
  assert.equal(await lang.inputValue(), 'auto')
  assert.equal(await theme.inputValue(), 'auto')
  await fitsMobile(en)
  const background = () => en.locator('#lesson').evaluate(el => getComputedStyle(el).backgroundColor)
  const darkBackground = await background()
  await en.emulateMedia({colorScheme: 'light'})
  await expectDisplay(en, 'en', 'light')
  await en.waitForFunction(color => getComputedStyle(document.querySelector('#lesson')).backgroundColor !== color, darkBackground)

  // Overrides survive reload, while Auto returns to the current device settings.
  await lang.selectOption('th')
  await theme.selectOption('dark')
  await expectDisplay(en, 'th', 'dark')
  await expectStep(steps[reading], en)
  await en.reload({waitUntil: 'domcontentloaded'})
  await expectStep(steps[reading], en)
  await expectDisplay(en, 'th', 'dark')
  assert.equal(await lang.inputValue(), 'th')
  assert.equal(await theme.inputValue(), 'dark')
  await lang.selectOption('auto')
  await theme.selectOption('auto')
  await expectDisplay(en, 'en', 'light')
  await expectStep(englishSteps[reading], en)
  await en.emulateMedia({colorScheme: 'dark'})
  await expectDisplay(en, 'en', 'dark')
  await en.reload({waitUntil: 'domcontentloaded'})
  await expectDisplay(en, 'en', 'dark')
  await expectStep(englishSteps[reading], en)

  await en.click('#all')
  assert.deepEqual(await en.locator('#body .card-name').allTextContents(), englishSteps.map(s => s.short))
  await fitsMobile(en)
  await en.click('#close')
  await en.click('#guide')
  assert.deepEqual(await en.locator('#tabs button').allTextContents(), englishReference.map(t => t.title))
  await en.locator('#tabs button[data-topic="survey"]').click()
  const questions = englishReference.find(t => t.id === 'survey').sections.flatMap(s => s.bullets)
  assert.equal(questions.length, 31)
  assert.deepEqual(await en.locator('#body li').allTextContents(), questions)
  await fitsMobile(en)
  await en.click('#close')
  await en.click('#help')
  const help = await en.locator('#body').innerText()
  assert.match(help, /[a-zA-Z]{5}/)
  assert.doesNotMatch(await en.locator('#modal-title').innerText(), /[\u0E00-\u0E7F]/)
  await en.click('#close')
  for (let i = 0; i < englishSteps.length; i++) {
    const step = englishSteps[(reading + i) % englishSteps.length]
    if (i) await en.click('#next')
    await expectStep(step, en)
    assert.deepEqual(await en.locator('#beats strong').allTextContents(), step.beats.map(([title]) => title))
    await fitsMobile(en)
  }
  await en.close()

  // Unsupported locales fall back to English, including the non-WebGL view.
  const fallback = await newPage('fr-FR', 'dark')
  await fallback.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : getContext.call(this, type, ...args)
    }
  })
  await fallback.goto(entry.href, {waitUntil: 'domcontentloaded'})
  await fallback.locator('#fallback').waitFor({state: 'visible'})
  await expectStep(englishSteps[reading], fallback)
  await expectDisplay(fallback, 'en', 'dark')
  await fallback.locator('#still').evaluate(image => image.decode())
  await fallback.selectOption('#theme', 'light')
  await fallback.selectOption('#language', 'th')
  await expectStep(steps[reading], fallback)
  await fallback.selectOption('#language', 'en')
  await expectStep(englishSteps[reading], fallback)
  await expectDisplay(fallback, 'en', 'light')
  await fitsMobile(fallback)
  assert.deepEqual(errors, [], 'Unexpected browser exception: ' + errors.join('\n'))
  console.log('Passed Thai and English checks for 13 scenes, viewer controls, 31 survey items, mobile layout, themes, saved preferences and fallback.')
} finally {
  await Promise.all([browser?.close(), server?.close()])
}
