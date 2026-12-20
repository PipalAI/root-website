import { expect, test } from '@playwright/test'

for (const path of ['/', '/docs/get-started/']) {
  test(`${path} fits the viewport`, async ({ page }) => {
    await page.goto(path)
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready
      const root = document.documentElement
      return root.scrollWidth - root.clientWidth
    })
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('Explore the CLI leads to command examples and the manual installation guide', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Pipal Root on GitHub' })).toHaveAttribute('href', 'https://github.com/PipalAI/root')
  await page.getByRole('link', { name: 'Explore the CLI' }).click()
  await expect(page).toHaveURL('/#cli')
  await expect(page.locator('#panel-plan')).toBeInViewport()
  await page.locator('#cli').getByRole('link', { name: 'install Root from source' }).click()
  await expect(page).toHaveURL('/docs/get-started/')
  await expect(page.locator('#command-1-1')).toHaveText('git clone https://github.com/PipalAI/root.git pipal-root && cd pipal-root')
  await expect(page.getByText('go run ./packaging/build-release.go -out dist')).toBeVisible()
})

test('apply shows the full plan once before the illustrated confirmation and progress', async ({ page }) => {
  await page.goto('/#cli')
  const plan = await page.locator('#transcript-plan pre').textContent()
  await page.locator('[data-command=apply]').click()
  await page.locator('[data-show=apply]').click()
  const output = await page.locator('#transcript-apply pre').textContent()
  expect(output?.split('Apply these changes? [y/N] y\n')).toEqual([`${plan}\n`, expect.stringMatching(/^Command log:/)])
  expect(output).toContain('If rootless Docker is not already configured')
})

test('the upgrade example copies only the preview and shows the verified target', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#cli')
  await page.locator('[data-command=upgrade]').click()
  await page.getByRole('button', { name: 'Copy upgrade command' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('pipal-root upgrade codex')
  await page.locator('[data-show=upgrade]').click()
  const result = page.locator('#transcript-upgrade')
  await expect(result).toContainText('Switch /usr/local/bin/codex')
  await expect(result).toContainText(/SHA-256 [a-f0-9]{64}/)
  await expect(result).not.toContainText('Applying ')
})

test('the guide contents jump to the checksum command and copy it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/docs/get-started/')
  const contents = page.getByRole('navigation', { name: 'Guide contents' })
  const summary = contents.locator('summary')
  if (await summary.isVisible()) await summary.click()
  await contents.getByRole('link', { name: /verify the checksum/i }).click()
  await expect(page).toHaveURL('/docs/get-started/#verify-the-checksum')
  const heading = page.getByRole('heading', { name: /verify the checksum/i })
  await expect(heading).toBeVisible()
  await expect(heading).toBeInViewport({ ratio: 1 })
  await expect(contents.locator('[aria-current=location]')).toHaveAttribute('href', '#verify-the-checksum')

  const checksum = page.getByRole('figure').filter({ hasText: 'sha256sum' })
  const copy = checksum.getByRole('button', { name: /copy/i })
  await copy.click()
  await expect(copy).toHaveAttribute('data-state', 'copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await checksum.locator('code').textContent())
})

test('switching from plan to doctor opens the full transcript and Escape dismisses it', async ({ page }) => {
  await page.goto('/')
  const plan = page.locator('#panel-plan')
  const doctor = page.locator('#panel-doctor')
  await expect(plan).toBeVisible()
  await page.locator('button[data-command="doctor"]').click()
  await expect(plan).toBeHidden()
  await expect(doctor).toBeVisible()

  const trigger = doctor.getByRole('button', { name: 'Full transcript' })
  await trigger.click()
  const dialog = doctor.locator('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('space used, 0% inodes used')
  await expect(dialog).toContainText('Summary')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('the theme survives a reload', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('html')
  const next = (await root.getAttribute('data-theme')) === 'dark' ? 'light' : 'dark'
  await page.locator('[data-theme-toggle]:visible').first().click()
  await expect(root).toHaveAttribute('data-theme', next)
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', next)
})

test('Tailscale updates the TOML and Reset restores the starter', async ({ page }) => {
  await page.goto('/#configuration')
  const section = page.locator('#configuration')
  const tailscale = section.locator('input[type="checkbox"][name="tailscale"]')
  const toml = page.locator('#toml')

  await expect(tailscale).not.toBeChecked()
  await expect(toml).toContainText('tailscale = false')
  const starter = await toml.innerText()

  await tailscale.press('Space')
  await expect(tailscale).toBeChecked()
  await expect(toml).toContainText('tailscale = true')

  await section.getByRole('button', { name: /reset/i }).click()
  await expect(tailscale).not.toBeChecked()
  await expect(toml).toHaveText(starter)
})

test('the TOML export respects the username rules and matches the preview', async ({ page }) => {
  await page.goto('/#configuration')
  const name = page.getByRole('textbox', { name: 'Developer name' })
  const download = page.getByRole('button', { name: 'Download' })
  const copy = page.getByRole('button', { name: 'Copy TOML' })
  for (const invalid of ['root', '0user', '', 'user"']) {
    await name.fill(invalid)
    await expect(page.locator('#name-error')).toBeVisible()
    await expect(download).toBeDisabled()
    await expect(copy).toBeDisabled()
  }
  await name.fill('dev_2')
  await page.getByRole('checkbox', { name: 'Codex CLI' }).uncheck()
  const preview = await page.locator('#toml').textContent()
  expect(preview).toContain('developer = "dev_2"')
  expect(preview).toContain('codex = false')
  const received = page.waitForEvent('download')
  await download.click()
  const file = await received
  expect(file.suggestedFilename()).toBe('config.toml')
  const stream = await file.createReadStream()
  const result = await stream.toArray()
  expect(Buffer.concat(result).toString('utf8')).toBe(preview)
})

test('the navigation works with the keyboard', async ({ page }) => {
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Navigation' })
  if (await toggle.isVisible()) {
    await toggle.press('Enter')
    await expect(page.getByRole('link', { name: 'How it works' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await toggle.press('Enter')
  }
  const summary = page.locator('summary').filter({ hasText: 'Docs' })
  await summary.press('Enter')
  await page.keyboard.press('Tab')
  const guide = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Start with an agent' })
  await expect(guide).toBeFocused()
  await guide.press('Enter')
  await expect(page).toHaveURL('/docs/agents/')
})

test('the built-in components can be explored one at a time', async ({ page }) => {
  await page.goto('/#included')
  const details = page.locator('#included details')
  await expect(details).toHaveCount(5)
  for (const panel of await details.all()) {
    await panel.locator('summary').click()
    await expect(panel.locator('p')).toBeVisible()
    await expect(page.locator('#included details[open]')).toHaveCount(1)
  }
})
