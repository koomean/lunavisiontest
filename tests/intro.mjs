import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {steps} from '../src/steps.en.js'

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
  async function visit({mobile = false, hash = '', reducedMotion = 'no-preference'} = {}) {
    const page = await browser.newPage({
      locale: mobile ? 'th-TH' : 'en-US',
      colorScheme: mobile ? 'dark' : 'light',
      viewport: mobile ? {width: 390, height: 844} : {width: 1440, height: 960},
      isMobile: mobile, hasTouch: mobile, reducedMotion
    })
    page.setDefaultTimeout(10000)
    page.on('pageerror', error => errors.push(error.message))
    const entry = new URL(url)
    entry.hash = hash
    await page.goto(entry.href, {waitUntil: 'domcontentloaded'})
    await page.locator('#title:not(:empty)').waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), mobile ? 'th' : 'en')
    return page
  }
  async function expectOpen(page, skipLabel) {
    await page.locator('dialog#luna-intro:modal').waitFor()
    const skip = page.locator('#skip-intro')
    assert.match(await skip.innerText(), skipLabel)
    const {x, y, width, height} = await skip.boundingBox()
    const viewport = page.viewportSize()
    assert.ok(x > viewport.width / 2 && x + width <= viewport.width && y >= 0 && y + height < viewport.height / 2,
      'Skip control must fit in the upper right of the viewport')
  }
  async function expectReady(page, hash = '') {
    assert.equal(await page.locator('#luna-intro').isVisible(), false)
    assert.equal(new URL(page.url()).hash, hash)
    assert.ok(await page.evaluate(() => [document.documentElement, document.body].every(
      el => !['hidden', 'clip'].includes(getComputedStyle(el).overflowY)
    )), 'Scroll lock should be released')
    const brand = page.locator('header .brand')
    assert.ok(await brand.locator('svg.brand-icon').isVisible())
    assert.equal((await brand.innerText()).replace(/\s/g, ''), 'LunaV.')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.locator('#next').click({trial: true})
  }
  const mainSite = 'https://lunavision.koomean.com/'
  async function expectMainSite(page, label, notice) {
    const link = page.locator('header a#main-site')
    assert.ok(await link.isVisible())
    assert.equal(await link.getAttribute('href'), mainSite)
    assert.equal(await link.getAttribute('target'), '_blank')
    const rel = (await link.getAttribute('rel')).split(/\s+/)
    assert.ok(rel.includes('noopener') && rel.includes('noreferrer'))
    assert.match(await link.textContent(), label)
    for (const attribute of ['aria-label', 'title']) {
      const value = await link.getAttribute(attribute)
      assert.match(value, label)
      assert.match(value, notice)
    }
  }

  const desktop = await visit()
  await expectOpen(desktop, /skip/i)
  await desktop.click('#skip-intro')
  await desktop.locator('#luna-intro').waitFor({state: 'hidden', timeout: 1500})
  await expectReady(desktop)
  await desktop.reload({waitUntil: 'domcontentloaded'})
  await desktop.locator('#title:not(:empty)').waitFor()
  await expectReady(desktop)
  await desktop.click('#next')
  assert.equal(new URL(desktop.url()).hash, '#' + steps[1].id)
  await desktop.close()

  const mobile = await visit({mobile: true})
  await expectOpen(mobile, /ข้าม/)
  await mobile.locator('#luna-intro').waitFor({state: 'hidden', timeout: 8000})
  await expectReady(mobile)
  await expectMainSite(mobile, /เว็บหลัก/, /แท็บใหม่/)
  await mobile.tap('footer #intro-replay')
  await expectOpen(mobile, /ข้าม/)
  await mobile.emulateMedia({reducedMotion: 'reduce'})
  await mobile.locator('#luna-intro').waitFor({state: 'hidden', timeout: 1500})
  await expectReady(mobile)
  assert.equal(await mobile.isVisible('#intro-replay'), false)
  await mobile.emulateMedia({reducedMotion: 'no-preference'})
  await mobile.locator('#intro-replay').waitFor()
  await expectReady(mobile)
  await mobile.close()

  const linked = await visit({hash: '#reading'})
  await expectReady(linked, '#reading')
  const title = steps.find(step => step.id === 'reading').title
  assert.equal(await linked.innerText('#title'), title)
  await expectMainSite(linked, /main site/i, /new tab/i)
  await linked.context().route(mainSite, route => route.fulfill({
    contentType: 'text/html', body: '<title>LunaV test page</title>'
  }))
  const originalURL = linked.url()
  const [tab] = await Promise.all([
    linked.context().waitForEvent('page', {timeout: 5000}),
    linked.click('#main-site')
  ])
  await tab.waitForLoadState('domcontentloaded')
  assert.equal(tab.url(), mainSite)
  assert.equal(await tab.title(), 'LunaV test page')
  assert.ok(await tab.evaluate(() => window.opener === null && document.referrer === ''))
  await tab.close()
  assert.equal(linked.url(), originalURL)
  assert.equal(await linked.innerText('#title'), title)
  await linked.click('footer #intro-replay')
  await expectOpen(linked, /skip/i)
  await linked.keyboard.press('Escape')
  await linked.locator('#luna-intro').waitFor({state: 'hidden', timeout: 1500})
  await expectReady(linked, '#reading')
  assert.equal(await linked.innerText('#title'), title)
  await linked.close()

  const reduced = await visit({reducedMotion: 'reduce'})
  await expectReady(reduced)
  assert.equal(await reduced.isVisible('#intro-replay'), false)
  await reduced.close()

  assert.deepEqual(errors, [])
  console.log('Passed LunaV branding, intro, main-site link, deep links and reduced motion on desktop and mobile.')
} finally {
  await Promise.all([browser?.close(), server?.close()])
}
