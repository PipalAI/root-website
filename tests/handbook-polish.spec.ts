import { expect, test } from '@playwright/test'
import { resources } from '../src/data/site'

test('search matches plan ID spellings and ranks phrases above separate terms', async ({ page }) => {
  // Control the indexed text so ranking does not depend on guide copy or keywords.
  const section = (id: string, heading: string, body: string, literals: string[] = []) => ({
    href: '/docs/reference/#' + id, guide: 'CLI and configuration', heading, body, keywords: [id], literals,
  })
  await page.route('/search.json', route => route.fulfill({ json: [
    section('separate', 'Plan and ID', 'Choose a plan and note its ID.'),
    section('identifier', 'Another plan', 'The identifier and provider appear here.'),
    section('inside', 'Unrelated ID', 'Read the explanation.'),
    section('space', 'Spaced example', 'Check the Plan ID.'),
    section('underscore', 'Report example', 'Read plan_id.', ['plan_id']),
    section('hyphen', 'Hyphenated example', 'Find plan-id.', ['plan-id']),
    section('letter', 'Single letter', 'Use the label i.'),
  ] }))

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

test('search loads one index on demand and recovers from a failed request', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    if (request.resourceType() === 'fetch') requests.push(new URL(request.url()).pathname)
  })
  await page.route('/search.json', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto('/')
  await page.keyboard.press('/')
  const search = page.getByRole('dialog', { name: 'Search documentation' })
  const field = search.getByRole('searchbox')
  expect(requests).toEqual([])
  await field.fill('history')
  await expect(search.getByRole('status')).toContainText('Search unavailable')
  await expect(search.getByRole('link')).toHaveCount(resources.length)
  await field.press('Enter')
  await expect(field).toBeFocused()
  await field.fill('history only')
  await expect(search.locator('a[href="/docs/reference/#status"]')).toBeVisible()
  await field.fill('install-custom.sh')
  await expect(search.locator('a[href="/docs/extend/#install"]')).toBeVisible()
  expect(requests).toEqual(['/search.json', '/search.json'])
})

test('the search shortcut leaves a transcript open on its own', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Full transcript' }).click()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('/')
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await expect(page.locator('#search')).toBeHidden()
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
