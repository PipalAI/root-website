import { expect, test } from '@playwright/test'

test('presets update the switches and TOML while keeping the developer name', async ({ page }) => {
  await page.goto('/#configuration')
  const group = page.getByRole('group', { name: 'Configuration presets' })
  const developer = page.getByRole('textbox', { name: 'Developer name' })
  const preview = page.locator('#toml')
  const summary = page.locator('#preset-summary')
  const starter = group.getByRole('button', { name: 'Starter' })
  const terminal = group.getByRole('button', { name: 'Terminal only' })
  const managed = group.getByRole('button', { name: 'Keep host settings' })

  await expect(starter).toHaveAttribute('aria-pressed', 'true')
  await developer.fill('mira')
  const original = await preview.textContent()
  await terminal.press('Enter')
  await expect(terminal).toBeFocused()
  await expect(group.getByRole('button', { pressed: true })).toHaveText('Terminal only')
  await expect(summary).toContainText('Skip Codex and Docker')
  await expect(page.getByRole('checkbox', { name: 'Codex CLI' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Rootless Docker' })).not.toBeChecked()
  await expect(preview).toContainText('codex = false')
  await expect(preview).toContainText('rootless = false')
  await expect(preview).toContainText('ssh = true')
  await expect(preview).toContainText('developer = "mira"')

  await managed.click()
  await expect(group.getByRole('button', { pressed: true })).toHaveText('Keep host settings')
  await expect(developer).toHaveValue('mira')
  await expect(preview).toContainText('codex = true')
  for (const key of ['ssh', 'firewall', 'tuning', 'tailscale', 'rootless']) {
    await expect(preview).toContainText(key + ' = false')
  }

  await starter.click()
  await expect(preview).toHaveText(original!)
  await expect(developer).toHaveValue('mira')
})

test('custom switches, automatic preset matching and reset stay in sync', async ({ page }) => {
  await page.goto('/#configuration')
  const selected = page.getByRole('group', { name: 'Configuration presets' }).getByRole('button', { pressed: true })
  const summary = page.locator('#preset-summary')
  const developer = page.getByRole('textbox', { name: 'Developer name' })
  const codex = page.getByRole('checkbox', { name: 'Codex CLI' })
  const docker = page.getByRole('checkbox', { name: 'Rootless Docker' })

  await codex.uncheck()
  await expect(selected).toHaveCount(0)
  await expect(summary).toHaveText('Custom settings · 6 of 8 switches on.')
  await docker.uncheck()
  await expect(selected).toHaveText('Terminal only')
  await page.getByRole('checkbox', { name: 'Tailscale' }).check()
  await expect(selected).toHaveCount(0)

  await developer.fill('root')
  await page.getByRole('button', { name: 'Keep host settings' }).click()
  await expect(developer).toHaveValue('root')
  await expect(page.locator('#name-error')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Copy TOML' })).toBeDisabled()

  await page.getByRole('button', { name: 'Reset to defaults' }).click()
  await expect(selected).toHaveText('Starter')
  await expect(developer).toHaveValue('dev')
  await expect(codex).toBeChecked()
  await expect(docker).toBeChecked()
  await expect(page.getByRole('button', { name: 'Download' })).toBeEnabled()
})
