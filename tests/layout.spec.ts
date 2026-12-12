import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})

test('configuration controls and preview stay aligned', async ({ page }) => {
  const controls = page.locator('#developer, #configuration .actions button')
  const heights = await controls.evaluateAll(items => items.map(item => item.getBoundingClientRect().height))
  expect(heights).toHaveLength(3)
  expect(new Set(heights).size).toBe(1)

  const fields = await page.locator('#settings .fields').boundingBox()
  const file = await page.locator('#configuration .file').boundingBox()
  if (await page.evaluate(() => matchMedia('(width > 56rem)').matches)) {
    expect(file!.y).toBeCloseTo(fields!.y)
    expect(file!.height).toBeCloseTo(fields!.height)
  } else {
    expect(file!.y).toBeGreaterThan(fields!.y + fields!.height)
    expect(file!.width).toBeCloseTo(fields!.width)
  }
})

test('switching commands keeps the terminal and its footer in place', async ({ page }) => {
  const terminal = page.locator('.workflow .terminal:visible')
  const position = () => terminal.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return [rect.top + scrollY, rect.height, el.querySelector('.bottom')!.getBoundingClientRect().top + scrollY]
  })
  const bounds = await position()
  for (const command of await page.locator('[data-command]').all()) {
    await command.click()
    await expect(terminal).toHaveCount(1)
    await expect(terminal.locator('.prompt')).toContainText((await command.getAttribute('data-command'))!)
    expect(await position()).toEqual(bounds)
  }
})
