import { expect, test } from '@playwright/test'

const repo = 'https://github.com/PipalAI/root'

test('the first action leads to a copyable request and a separate approval step', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const hero = page.locator('.hero')
  await expect(hero).toContainText(/Agent-first/i)
  await expect(hero.getByRole('link', { name: 'Pipal Root', exact: true })).toHaveAttribute('href', repo)
  await hero.getByRole('link', { name: 'Get started with an agent' }).click()
  await expect(page).toHaveURL('/docs/agents/')
  await page.getByRole('button', { name: 'Copy prompt to set up a new server' }).click()
  const prompt = (await page.locator('#prompt-setup').textContent())!
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(prompt)
  expect(prompt).toBe(`Use ${repo} to prepare an Ubuntu development server for Node.js. I want a new developer account, Git and a terminal I can reconnect to. Build and test it locally. Show me the proposal and wait for my approval before connecting to the server.`)
  const article = page.locator('[data-guide]')
  await expect(article).toContainText('limit live work to read-only checks')
  await expect(page.locator('#approval + p')).toHaveText('A question only authorizes inspection. Installation and applying the live plan each need your approval.')
  const install = article.getByRole('listitem').filter({ hasText: 'Authorize installation' })
  await expect(install).toContainText('compares all three SHA-256 values with the local ones')
  await expect(install.getByRole('link', { name: 'install-custom.sh' })).toHaveAttribute('href', '/docs/extend/#install')
  await article.getByRole('link', { name: 'original plan ID' }).click()
  await expect(page).toHaveURL('/docs/reference/#apply')
  await expect(page.locator('[data-guide]')).toContainText('pipal-root apply --yes --expect-plan ID')
})

test('each example copies only the request and links to the same prompt in the handbook', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#how-it-works')
  const examples = page.locator('#how-it-works')
  const radio = examples.getByRole('radiogroup', { name: 'Ask your agent.' }).getByRole('radio')
  await expect(radio).toHaveCount(4)
  const choicesAndPanes = examples.locator('input[type=radio], .example')
  expect(await choicesAndPanes.evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('aria-controls') ?? node.id)
  )).toEqual([
    'example-setup', 'example-health', 'example-upgrade', 'example-discourse',
    'example-setup', 'example-health', 'example-upgrade', 'example-discourse',
  ])
  const prompts = new Map<string, string>()
  for (const [index, task] of ['setup', 'health', 'upgrade', 'discourse'].entries()) {
    await examples.locator('label').nth(index).click()
    await expect(radio.nth(index)).toBeChecked()
    const panel = examples.locator('.example:visible')
    await expect(panel).toHaveCount(1)
    await expect(panel).toHaveAttribute('id', 'example-' + task)
    await expect(panel.getByRole('link')).toHaveAttribute('href', '/docs/agents/#' + task)
    await panel.getByRole('button', { name: /Copy prompt/ }).click()
    const prompt = (await panel.locator('#prompt-' + task).textContent())!
    expect(prompt).toContain(repo)
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(prompt)
    prompts.set(task, prompt)
  }
  await examples.getByRole('link').click()
  await expect(page).toHaveURL('/docs/agents/#discourse')
  for (const [task, prompt] of prompts) {
    await expect(page.locator('#prompt-' + task)).toHaveText(prompt)
  }
})

test('example requests are keyboard accessible without JavaScript', async ({ browser, viewport, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport, baseURL })
  await page.goto('/#how-it-works')
  const region = page.locator('#how-it-works')
  await region.getByRole('radio', { name: 'Set up a new server' }).press('ArrowDown')
  await expect(region.getByRole('radio', { name: 'Check my servers' })).toBeChecked()
  await expect(region.locator('#prompt-health')).toBeVisible()
  await expect(region.locator('#prompt-setup')).toBeHidden()
  await expect(region.getByRole('button')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(region.getByRole('link')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/docs/agents/#health')
  await page.close()
})

test('a blocked clipboard selects the prompt and keeps the fallback readable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('/docs/agents/#setup')
  const request = page.locator('.request').first()
  await request.getByRole('button').click()
  const status = request.getByRole('status')
  await expect(status).toContainText('Copy manually')
  await expect(status).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(await request.locator('p').textContent())
})
