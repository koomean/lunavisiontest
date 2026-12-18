import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {steps} from '../src/steps.js'
import {reference} from '../src/reference.js'

assert.equal(steps.length, 13)
assert.equal(new Set(steps.map(step => step.id)).size, steps.length)
assert.equal(reference.length, 5)
for (const step of steps) {
  assert.equal(step.beats.length, 3, step.id)
  assert.ok(reference.some(topic => topic.id === step.ref), step.id)
}
const survey = reference.find(topic => topic.id === 'survey')
assert.deepEqual(survey.sections.map(section => section.bullets.length), [5, 17, 5, 4])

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
  const page = await browser.newPage({viewport: {width: 1440, height: 960}})
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const click = selector => page.locator(selector).click()
  const modal = page.locator('#modal')
  const pressed = (selector, value) => page.waitForFunction(
    ([selector, expected]) => document.querySelector(selector)?.getAttribute('aria-pressed') === expected,
    [selector, String(value)]
  )
  async function expectStep({id, title}) {
    await page.waitForFunction(([id, title]) =>
      location.hash === '#' + id && document.querySelector('#title')?.textContent.trim() === title,
      [id, title]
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
  async function fitsMobile() {
    await page.evaluate(() => document.fonts.ready)
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(width <= page.viewportSize().width + 1, 'Unexpected horizontal page overflow at ' + new URL(page.url()).hash)
  }

  const entry = new URL(url)
  entry.hash = 'room'
  await page.goto(entry.href, {waitUntil: 'domcontentloaded'})
  await expectStep(steps[0])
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
  assert.deepEqual(errors, [], 'Unexpected browser exception: ' + errors.join('\n'))
  console.log('Passed desktop and mobile checks for 13 scenes, viewer controls, navigation, dialogs and 31 survey items.')
} finally {
  await Promise.all([browser?.close(), server?.close()])
}
