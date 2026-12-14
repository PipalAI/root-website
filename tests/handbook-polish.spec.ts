import { expect, test } from '@playwright/test'
import { resources } from '../src/data/site'

test('search matches plan ID spellings and ranks phrases above separate terms', async ({ page }) => {
  // Control the indexed text so ranking does not depend on guide copy or keywords.
  await page.route(/\/docs\/[^/]+\/$/, route => route.fulfill({
    contentType: 'text/html',
    body: new URL(route.request().url()).pathname === '/docs/reference/' ? `
      <article data-guide>
        <h2 id="separate">Plan and ID</h2><p>Choose a plan and note its ID.</p>
        <h2 id="identifier">Another plan</h2><p>The identifier and provider appear here.</p>
        <h2 id="inside">Unrelated ID</h2><p>Read the explanation.</p>
        <h2 id="space">Spaced example</h2><p>Check the Plan ID.</p>
        <h2 id="underscore">Report example</h2><p>Read <code>plan_id</code>.</p>
        <h2 id="hyphen">Hyphenated example</h2><p>Find <code>plan-id</code>.</p>
        <h2 id="letter">Single letter</h2><p>Use the label i.</p>
      </article>` : '',
  }))

  await page.goto('/docs/')
  await page.keyboard.press('/')
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  const field = search.getByRole('searchbox')
  const results = search.getByRole('link')
  for (const query of ['plan ID', 'plan_id', 'plan-id']) {
    await field.fill(query)
    await expect(search.getByRole('status')).toHaveText('4 sections')
    expect(await results.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(
      ['underscore', 'hyphen', 'space', 'separate'].map(id => '/docs/reference/#' + id),
    )
    await expect(search.locator('mark')).toHaveText(['plan_id', 'plan-id', 'Plan ID', 'ID'])
  }
  await field.fill('i')
  await expect(search.getByRole('status')).toHaveText('1 section')
  await expect(results).toHaveAttribute('href', '/docs/reference/#letter')
})

test('search finds real short commands and the plan ID instructions', async ({ page }) => {
  await page.goto('/docs/')
  await page.keyboard.press('/')
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  const field = search.getByRole('searchbox')
  for (const [query, href] of [
    ['hc', '/docs/daily-use/#sessions'],
    ['ssh', '/docs/security/#keys'],
    ['ufw', '/docs/security/#access'],
    ['dv', '/docs/recipes/#verify'],
  ]) {
    await field.fill(query)
    await expect(search.locator(`a[href="${href}"]`)).toBeVisible()
  }
  await field.fill('plan ID')
  await expect(search.getByRole('link').first()).toHaveAttribute('href', '/docs/reference/#apply')
})

test('the built sitemap lists exactly the twelve canonical routes', async ({ page, request }) => {
  const paths = ['/', '/docs/', ...resources.map(({ href }) => href)]
  const responses = await Promise.all(paths.map(path => request.get(path)))
  const html = await Promise.all(responses.map(response => response.text()))
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  const { canonicals, locations, valid } = await page.evaluate(({ html, xml }) => {
    const parser = new DOMParser()
    const tree = parser.parseFromString(xml, 'application/xml')
    const ns = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    return {
      canonicals: html.map(source => parser.parseFromString(source, 'text/html')
        .querySelector('link[rel="canonical"]')?.getAttribute('href')),
      locations: Array.from(tree.getElementsByTagNameNS(ns, 'loc'), node => node.textContent),
      valid: tree.documentElement.localName === 'urlset' && tree.documentElement.namespaceURI === ns,
    }
  }, { html, xml: await sitemap.text() })
  expect(valid).toBe(true)
  expect(locations).toHaveLength(12)
  expect(locations.map(url => new URL(url!).pathname)).toEqual(paths)
  expect(locations).toEqual(canonicals)
})
