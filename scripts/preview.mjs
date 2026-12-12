// Save a small set of screenshots for visual checks.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const reference = process.argv.includes('--reference')
const url = reference ? 'https://www.pipalai.org/' : 'http://127.0.0.1:4321/'
const out = 'test-results/previews'
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [width, height, colorScheme] of [[1440, 940, 'light'], [1280, 860, 'dark'], [390, 844, 'light'], [1024, 768, 'light']]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' })
    page.on('pageerror', error => console.error(error))
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${out}/${reference ? 'pipal' : 'root'}-${width}.png`, fullPage: !reference })
    await page.close()
  }
} finally {
  await browser.close()
}
