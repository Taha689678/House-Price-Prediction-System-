// End-to-end check of the running app in the browsers installed on this computer.
// Start both servers first, then: npm run e2e
// Screenshots are written to docs/screenshots/.
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:5173'
const SHOTS = fileURLToPath(new URL('../../docs/screenshots/', import.meta.url))
const BROWSERS = ['chrome', 'msedge']
const VIEWPORTS = { desktop: { width: 1366, height: 850 }, mobile: { width: 375, height: 812 } }

let failures = 0
function check(ok, what) {
  if (!ok) failures += 1
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`)
}

async function noSidewaysScroll(page, what) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  check(extra <= 0, `${what}: no sideways scrolling`)
}

async function fill(page, locality) {
  await page.getByLabel('City', { exact: true }).selectOption('Lahore')
  await page.getByLabel('Locality', { exact: true }).fill(locality)
  await page.getByLabel('Property type', { exact: true }).selectOption('House')
  await page.getByLabel('Area (marla)', { exact: true }).fill('10')
  await page.getByLabel('Bedrooms', { exact: true }).fill('4')
  await page.getByLabel('Bathrooms', { exact: true }).fill('4')
}

async function journey(browser, name, size) {
  const label = `${name} ${size}`
  const context = await browser.newContext({ viewport: VIEWPORTS[size] })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    // A refused request (422) is logged by the browser; it is an expected case here.
    if (message.type() === 'error' && !message.text().includes('422')) errors.push(message.text())
  })
  const shot = async (file) => {
    if (name === 'chrome') await page.screenshot({ path: `${SHOTS}${file}-${size}.png` })
  }
  const open = async (path, heading) => {
    await page.goto(BASE + path)
    await page.getByRole('heading', { name: heading }).first().waitFor()
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(900) // entrance animations
  }

  // The intro plays once per visit and closes by itself.
  await page.goto(BASE + '/')
  const skip = page.getByRole('button', { name: 'Skip intro' })
  await skip.waitFor()
  await page.waitForTimeout(1900)
  await shot('intro')
  check(await page.getByRole('status').filter({ hasText: /valuation service|Ready|unavailable/ }).first().isVisible(), `${label}: intro says what it is checking`)
  const closed = await skip.waitFor({ state: 'detached', timeout: 10_000 }).then(() => true, () => false)
  check(closed, `${label}: intro closes by itself`)
  await page.reload()
  await page.getByRole('heading', { name: /Discover what your property/ }).waitFor()
  check(await skip.count() === 0, `${label}: intro does not repeat in the same visit`)

  await open('/', /Discover what your property/)
  await shot('home')
  await noSidewaysScroll(page, `${label} home`)

  await open('/predict', /./)
  await noSidewaysScroll(page, `${label} valuation`)
  await page.getByRole('button', { name: 'Get estimate' }).click()
  check(await page.getByLabel('City', { exact: true }).getAttribute('aria-invalid') === 'true', `${label}: empty form is rejected`)

  await fill(page, 'zzzz qqq')
  await page.getByRole('button', { name: 'Get estimate' }).click()
  check(await page.getByText(/not in our data for Lahore/).isVisible(), `${label}: unknown locality is refused`)

  await fill(page, '  dha   defence ')
  await shot('valuation')
  const answered = page.waitForResponse((r) => r.url().endsWith('/api/predict') && r.request().method() === 'POST')
  const started = Date.now()
  await page.getByRole('button', { name: 'Get estimate' }).click()
  const response = await answered
  const elapsed = Date.now() - started
  const body = await response.json()
  check(response.status() === 200 && body.predicted_price > 0, `${label}: estimate returned in ${elapsed} ms`)
  await page.waitForURL('**/results')
  const exact = `PKR ${Math.round(body.predicted_price).toLocaleString('en-US')}`
  check(await page.getByText(exact).waitFor().then(() => true, () => false), `${label}: result page shows the API price ${exact}`)
  check(await page.getByTestId('basis').innerText().then((t) => t.includes(body.model_version)), `${label}: version ${body.model_version} shown`)
  await page.waitForTimeout(1500) // count-up
  await shot('result')
  await noSidewaysScroll(page, `${label} result`)

  await open('/analytics', /Property markets/)
  check(await page.locator('.recharts-bar-rectangle').count() === 5, `${label}: chart has five cities`)
  await shot('markets')
  await noSidewaysScroll(page, `${label} markets`)

  await open('/about', /About our estimates/)
  check(await page.getByText('How close we come, city by city').isVisible(), `${label}: accuracy by city shown`)
  await shot('about')
  await noSidewaysScroll(page, `${label} about`)

  if (size === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('link', { name: 'Markets' }).first().click()
    await page.waitForURL('**/analytics')
    check(true, `${label}: menu navigates`)
  }

  check(errors.length === 0, `${label}: no console errors ${errors.slice(0, 2).join(' | ')}`)
  await context.close()
}

async function serviceDown(browser) {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.route('**/api/**', (route) => route.abort())
  await page.goto(`${BASE}/predict`)
  await page.getByText(/Valuations are temporarily unavailable/).waitFor({ timeout: 20_000 })
  check(true, 'API down: the visitor is told')
  await context.close()
}

mkdirSync(SHOTS, { recursive: true })
for (const channel of BROWSERS) {
  const browser = await chromium.launch({ channel })
  for (const size of Object.keys(VIEWPORTS)) {
    try {
      await journey(browser, channel, size)
    } catch (error) {
      check(false, `${channel} ${size}: ${error.message.split('\n')[0]}`)
    }
  }
  if (channel === 'chrome') await serviceDown(browser)
  await browser.close()
}
console.log(failures ? `${failures} check(s) failed` : 'All checks passed')
process.exit(failures ? 1 : 0)
