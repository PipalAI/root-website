import type { APIRoute } from 'astro'
import { resources } from '../data/site'

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/docs/', ...resources.map(({ href }) => href)]
  const urls = paths.map(path => {
    const location = new URL(path, site).href.replaceAll('&', '&amp;')
    return `  <url><loc>${location}</loc></url>`
  })
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
