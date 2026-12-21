import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const origin = new URL(process.env.HERA_QA_ORIGIN)
assert.equal(origin.protocol, 'http:')
assert.ok(['localhost', '127.0.0.1'].includes(origin.hostname))
assert.equal((await (await fetch(new URL('/api/health/db', origin))).json()).test, true)

const browser = await chromium.launch()
const samples = []
try {
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    await page.addInitScript(() => {
      window.metrics = { lcp: null, cls: 0, longTaskMs: 0 }
      new PerformanceObserver((list) => {
        window.metrics.lcp = list.getEntries().at(-1)?.startTime ?? null
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) if (!item.hadRecentInput) window.metrics.cls += item.value
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) window.metrics.longTaskMs += Math.max(0, item.duration - 50)
      }).observe({ type: 'longtask', buffered: true })
    })
    await page.goto(origin.href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => window.metrics.lcp !== null, undefined, { timeout: 5000 })
    samples.push(await page.evaluate(() => ({
      ...window.metrics,
      navigationMs: performance.getEntriesByType('navigation')[0].loadEventEnd,
      encodedBytes: performance.getEntriesByType('resource').reduce((total, item) => total + item.encodedBodySize, 0),
      sampleEndMs: performance.now(),
    })))
    await page.close()
  }
  console.log(JSON.stringify({ browser: browser.version(), viewport: '390×844', samples }, null, 2))
} finally {
  await browser.close()
}
