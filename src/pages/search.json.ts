import type { APIRoute, AstroInstance } from 'astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { decodeHTML } from 'entities'
import { ELEMENT_NODE, TEXT_NODE, parse, type Node } from 'ultrahtml'
import { querySelector } from 'ultrahtml/selector'
import { resources } from '../data/site'

export type Entry = { guide: string; heading: string; body: string; href: string; keywords: string[]; literals: string[] }

const guides = import.meta.glob<AstroInstance>('./docs/*.astro', { eager: true })
const blocks = new Set(['h3', 'p', 'li', 'pre', 'dt', 'dd', 'tr', 'aside'])

function sections(html: string, guide: string, href: string) {
  const entries: Entry[] = []
  let section: Entry | undefined

  // Read each prose block once, including nested lists. Keep adjacent table fields separate.
  function text(node: Node, entry?: Entry, definition = false): string {
    if (node.type === TEXT_NODE) return decodeHTML(node.value)
    if (node.type !== ELEMENT_NODE) return ''
    const { name, attributes, children } = node
    const key = definition || name === 'dt' || (name === 'th' && attributes.scope === 'row')
    const separator = name === 'tr' || name === 'th' || name === 'td' ? ' ' : ''
    const value = children.map(child => text(child, entry, key)).join(separator)
    if (entry && name === 'code' && node.parent.name !== 'pre') {
      entry.literals.push(value.trim())
      if (key) entry.keywords.push(value.toLowerCase())
    }
    return value
  }

  function visit(node: Node) {
    if (node.type !== ELEMENT_NODE) return
    if (node.name === 'h2') {
      const id = node.attributes.id
      section = { guide, href: href + '#' + id, heading: text(node).trim(), body: '', keywords: [id.replaceAll('-', ' ')], literals: [] }
      entries.push(section)
    } else if (section && blocks.has(node.name)) {
      section.body += ' ' + text(node, section).replace(/\s+/g, ' ').trim()
    } else {
      node.children.forEach(visit)
    }
  }

  visit(querySelector(parse(html), '[data-guide]'))
  if (!entries.length) throw new Error(`No searchable sections in ${href}`)
  return entries
}

export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create({ astroConfig: { site: site?.href } })
  const pages = await Promise.all(resources.map(async ({ href, label }) => {
    const page = guides['.' + href.slice(0, -1) + '.astro']
    const html = await container.renderToString(page.default, { request: new Request(new URL(href, site)) })
    return sections(html, label, href)
  }))
  return Response.json(pages.flat())
}
