import { expect, test } from '@playwright/test'
import { resources } from '../src/data/site'

test('the homepage opens the handbook and every guide is listed', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Read the docs' }).click()
  await expect(page).toHaveURL('/docs/')
  const chapters = page.locator('main article')
  await expect(chapters).toHaveCount(resources.length)
  for (const { label, href } of resources) {
    expect(href).toMatch(/^\/docs\/[^/]+\/$/)
    await expect(chapters.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href)
  }
  await chapters.getByRole('link', { name: 'Retry setup' }).click()
  await expect(page).toHaveURL('/docs/recovery/#interrupted')
  await expect(page.locator('h2#interrupted')).toBeInViewport()
})

test('all internal links resolve, headings match the contents and search index, and guides fit the screen', async ({ page, request }) => {
  const paths = ['/', '/docs/', '/404.html', ...resources.map(r => r.href)]
  const sections: string[] = []
  const failures: string[] = []
  const links = new Map<string, string[]>()
  const ids = new Map<string, Set<string>>()
  page.on('pageerror', err => failures.push(err.message))
  for (const path of paths) {
    const response = await page.goto(path)
    expect(response?.ok(), path).toBeTruthy()
    const finalPath = new URL(page.url()).pathname
    if (path !== '/404.html') {
      expect(finalPath).toBe(path)
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(new URL(canonical!).pathname).toBe(path)
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!)
    }
    const data = await page.evaluate(async () => {
      await document.fonts.ready
      const allIds = Array.from(document.querySelectorAll('[id]'), el => el.id)
      return {
        allIds,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        toc: Array.from(document.querySelectorAll<HTMLAnchorElement>('nav.contents ol a'), a => a.hash),
        headings: Array.from(document.querySelectorAll('[data-guide] h2'), el => '#' + el.id),
        hrefs: Array.from(document.links)
          .filter(a => a.origin === location.origin)
          .map(a => a.pathname + a.hash),
      }
    })
    expect(data.overflow, path).toBeLessThanOrEqual(0)
    expect(data.allIds, path).toEqual([...new Set(data.allIds)])
    expect(data.toc, path).toEqual(data.headings)
    sections.push(...data.headings.map(hash => path + hash))
    if (path !== '/404.html' && path !== '/docs/' && path !== '/') expect(data.headings.length).toBeGreaterThan(0)
    // Cloudflare redirects /404.html to /404, so fragment links use the final URL.
    ids.set(finalPath, new Set(data.allIds))
    links.set(path, data.hrefs)
  }
  const index: { href: string }[] = await (await request.get('/search.json')).json()
  expect(index.map(entry => entry.href)).toEqual(sections)
  for (const [from, hrefs] of links) {
    for (const href of hrefs) {
      const [path, fragment] = href.split('#')
      if (!ids.has(path) || (fragment && !ids.get(path)?.has(fragment))) failures.push(from + ' → ' + href)
    }
  }
  expect(failures).toEqual([])
})

test('guide prose keeps word breaks around inline links and code', async ({ page }) => {
  const inline = '[data-guide] :is(p, aside, dd, li, td) > :is(a, code, em, strong, kbd)'
  for (const { href } of resources) {
    await page.goto(href)
    const joined = await page.locator(inline).evaluateAll(elements => {
      const text = (node: Node | null) => node?.nodeType === Node.TEXT_NODE ? node.textContent ?? '' : ''
      return elements.filter(el =>
        /[\p{L}\p{N}]$/u.test(text(el.previousSibling)) ||
        /^[\p{L}\p{N}]/u.test(text(el.nextSibling))
      ).map(el => el.textContent)
    })
    expect(joined, href).toEqual([])
  }
})

test('keyboard search finds a session command, follows the result and handles no matches', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('/')
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  const field = search.getByRole('searchbox')
  await expect(field).toBeFocused()
  await field.fill('hc attach')
  const first = search.getByRole('link').first()
  await expect(first).toHaveAttribute('href', '/docs/daily-use/#sessions')
  await field.press('ArrowDown')
  await expect(first).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/docs/daily-use/#sessions')
  await expect(page.getByRole('heading', {name: 'Leave a shell running'})).toBeInViewport()
  await page.getByRole('button', { name: 'Search documentation' }).click()
  await field.fill('nomatches_xyz')
  await expect(search).toContainText('No matching sections')
  await field.fill('')
  await expect(search.getByRole('link')).toHaveCount(resources.length)
  await page.keyboard.press('Escape')
  await expect(search).toBeHidden()
})

test('handbook search links a flag to its reference and finds settings on the same page', async ({ page }) => {
  await page.goto('/docs/')
  await page.getByRole('button', { name: /Search the guides/ }).click()
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  const field = search.getByRole('searchbox')
  await field.fill('--exit-code')
  await expect(search.getByRole('link').first()).toHaveAttribute('href', '/docs/reference/#options')
  await field.press('Enter')
  await expect(page).toHaveURL('/docs/reference/#options')
  await page.waitForLoadState('load')
  await page.keyboard.press('/')
  await field.fill('machine.create_developer')
  await search.getByRole('link', { name: /CLI and configuration TOML/ }).click()
  await expect(page).toHaveURL('/docs/reference/#configuration')
  await expect(search).toBeHidden()
  await expect(page.locator('h2#configuration')).toBeInViewport()
})

test('search distinguishes upgrade, operation help, operator instructions and recipe IDs', async ({ page }) => {
  await page.goto('/docs/')
  await page.keyboard.press('/')
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  for (const [query, href] of [
    ['upgrade', '/docs/reference/#upgrade'],
    ['--compact', '/docs/reference/#options'],
    ['--latest', '/docs/reference/#options'],
    ['run --help', '/docs/reference/#run'],
    ['operator skill', '/docs/daily-use/#agents'],
    ['--json', '/docs/reference/#options'],
    ['--expect-plan', '/docs/reference/#options'],
    ['plan ID', '/docs/reference/#apply'],
    ['operations', '/docs/reference/#operations'],
    ['manage several machines', '/docs/agents/#machines'],
    ['status COMPONENT/NAME', '/docs/reference/#status'],
    ['selector', '/docs/reference/#json'],
    ['ValidateConfig', '/docs/extend/#customize'],
    ['gitupdate', '/docs/extend/#maintenance'],
    ['rootless-docker/setup', '/docs/recipes/#plan'],
  ]) {
    await search.getByRole('searchbox').fill(query)
    await expect(search.getByRole('link').first()).toHaveAttribute('href', href)
  }
  await search.getByRole('searchbox').press('Enter')
  await expect(page).toHaveURL('/docs/recipes/#plan')
  await expect(page.locator('h2#plan')).toBeInViewport()
})

test('the agent and platform guides link the recorded setup trial', async ({ page }) => {
  const trial = 'https://github.com/PipalAI/root/blob/main/docs/results/2026-12-14-personal.md'
  await page.goto('/docs/agents/#machines')
  const aside = page.locator('#machines ~ aside').first()
  await expect(aside.getByRole('link', { name: 'recorded trial' })).toHaveAttribute('href', trial)
  await expect(aside).toContainText('terminal survived logout')
  await expect(aside).toContainText('hasn’t yet verified a complete live installation by an agent starting with just the repository link')
  await page.goto('/docs/platform/#evidence')
  const entry = page.locator('#evidence').locator('..').getByRole('link', { name: 'prepared the personal server build' })
  await expect(entry).toHaveAttribute('href', trial)
})

test('the homepage links to a separate recipe build with a matching command name', async ({ page }) => {
  await page.goto('/#included')
  await page.getByRole('link', { name: 'Explore the Discourse build' }).click()
  await expect(page).toHaveURL('/docs/recipes/')
  const build = page.locator('figure').filter({ hasText: 'go build' })
  await expect(build).toContainText('-o discourse-root')
  await expect(build).toContainText('-X github.com/PipalAI/root/internal/paths.Command=discourse-root')
  await expect(page.locator('[data-guide]')).toContainText('discourse-root run discourse-dev/update-dv')
  const install = page.locator('figure').filter({ hasText: 'bash ./install-custom.sh discourse-root' })
  for (const path of ['/usr/local/bin/discourse-root', '/etc/pipal-root/config.toml']) {
    await expect(install).toContainText(`test ! -e ${path} && test ! -L ${path} &&`)
  }
  await page.goto('/docs/extend/')
  for (const name of ['webapp-root', 'workspace-root']) {
    const example = page.locator('figure').filter({ hasText: `-o ${name}` })
    await expect(example).toContainText(`-X github.com/PipalAI/root/internal/paths.Command=${name}`)
  }
})

test('the homepage introduces herdr-core and the guide supplies its reconnect commands', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#sessions')
  await expect(page.locator('#sessions')).toContainText('herdr-core')
  await expect(page.locator('#sessions')).not.toContainText('hc attach')
  await page.getByRole('link', { name: 'Try a persistent terminal session' }).click()
  await expect(page).toHaveURL('/docs/daily-use/#sessions')
  await page.getByRole('button', { name: 'Copy commands to resume the session' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('hc ls\nhc read work --lines 50\nhc attach work')
})

test('resource inspection reflects the selected host state without JavaScript', async ({ browser, viewport, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport, baseURL })
  await page.goto('/docs/architecture/#fd-link')
  const result = page.locator('fieldset .outcome:visible')
  await expect(result).toHaveCount(1)
  await expect(result).toContainText('pending')
  await page.getByRole('radio', { name: 'Matching link' }).check()
  await expect(result).toContainText('already points to')
  await page.getByRole('radio', { name: 'Another file' }).check()
  await expect(result).toContainText('Leaving it alone')
  await page.close()
})
