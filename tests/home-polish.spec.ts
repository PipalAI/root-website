import { expect, test } from '@playwright/test'

test.describe('phone controls', () => {
  test.beforeEach(async ({ page, viewport }) => {
    test.skip(viewport!.width > 430, 'Phone layout')
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('CLI tab order follows the command picker, terminal and reference', async ({ page }) => {
    await page.goto('/')
    const cli = page.locator('#cli')
    await cli.locator('[data-command]').last().focus()

    for (const control of [
      cli.getByRole('button', { name: 'Copy plan command' }),
      cli.getByRole('button', { name: 'Full transcript' }),
      cli.getByRole('link', { name: 'CLI reference' }),
    ]) {
      await page.keyboard.press('Tab')
      await expect(control).toBeFocused()
    }
  })

  test('TOML copy failure stays inside the file and selects the source', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator.clipboard, 'writeText', {
        value: () => Promise.reject(new Error('Clipboard access denied')),
      })
    })
    for (const width of [320, 390, 430]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/')
      const file = page.locator('#configuration .file')
      await file.getByRole('button', { name: 'Copy TOML' }).click()
      const status = file.getByRole('status')
      await expect(status).toHaveText('Copy failed. Copy manually.')
      const bounds = (await file.boundingBox())!
      const message = (await status.boundingBox())!
      expect(message.x).toBeGreaterThan(bounds.x)
      expect(message.x + message.width).toBeLessThan(bounds.x + bounds.width)
      expect(message.y).toBeGreaterThan(bounds.y)
      expect(message.y + message.height).toBeLessThan(bounds.y + bounds.height)
      const source = (await file.locator('#toml').textContent())!
      expect(await page.evaluate(() => getSelection()?.toString().trimEnd())).toBe(source.trimEnd())
    }
  })

  test('copy and transcript controls respond across a 44 px target', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    for (const control of [
      page.getByRole('button', { name: 'Copy plan command' }),
      page.getByRole('button', { name: 'Full transcript' }),
      page.getByRole('button', { name: 'Copy TOML' }),
      page.getByRole('button', { name: /Copy prompt.*new server/i }),
    ]) {
      expect(await control.evaluate(button => {
        button.scrollIntoView({ block: 'center' })
        const rect = button.getBoundingClientRect()
        return [-21.5, 21.5].every(dx => [-21.5, 21.5].every(dy => {
          const hit = document.elementFromPoint(rect.x + rect.width / 2 + dx, rect.y + rect.height / 2 + dy)
          return button.contains(hit)
        }))
      })).toBe(true)
    }
  })
})

test('selecting CLI commands keeps the following section in place at tablet widths', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const commands = page.locator('#cli [data-command]')
  const plan = page.locator('#cli [data-command=plan]')
  const nextSection = page.locator('#configuration')
  const sectionTop = () => nextSection.evaluate(section => section.getBoundingClientRect().top + window.scrollY)

  for (const width of [801, 802, 820]) {
    await page.setViewportSize({ width, height: 900 })
    await plan.click()
    const restingTop = await sectionTop()

    for (const command of await commands.all()) {
      await command.click()
      await expect(command).toHaveAttribute('aria-pressed', 'true')
      const name = await command.getAttribute('data-command')
      expect(await sectionTop(), 'After selecting ' + name + ' at ' + width + ' px').toBe(restingTop)
    }
  }
})

test('hero actions share a row and keep the CLI icon at the tablet breakpoint', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 769, height: 900 })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const hero = page.locator('.hero')
  const start = hero.getByRole('link', { name: 'Get started with an agent' })
  const cli = hero.getByRole('link', { name: 'Explore the CLI' })
  const icon = cli.locator('svg')

  for (const width of [769, 788]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(icon, 'CLI icon at ' + width + ' px').toBeVisible()
    const startBounds = (await start.boundingBox())!
    const cliBounds = (await cli.boundingBox())!
    expect(cliBounds.y, 'Hero actions at ' + width + ' px').toBe(startBounds.y)
  }

  await page.setViewportSize({ width: 390, height: 900 })
  await expect(icon).toBeHidden()
})

test('Pipal footer links share the heading row on phones and stack on desktop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const footer = page.getByRole('contentinfo')
  const heading = footer.getByRole('heading', { name: 'Pipal', exact: true })
  const links = [
    footer.getByRole('link', { name: 'Pipal AI', exact: true }),
    footer.getByRole('link', { name: 'The Pipal Book', exact: true }),
  ]

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const headingBounds = (await heading.boundingBox())!
    const headingBottom = headingBounds.y + headingBounds.height

    for (const link of links) {
      const bounds = (await link.boundingBox())!
      if (width === 390) {
        expect(bounds.y).toBeLessThan(headingBottom)
        expect(bounds.y + bounds.height).toBeGreaterThan(headingBounds.y)
        expect(bounds.x).toBeGreaterThanOrEqual(headingBounds.x + headingBounds.width)
      } else {
        expect(bounds.y).toBeGreaterThanOrEqual(headingBottom)
      }
    }
  }
})
