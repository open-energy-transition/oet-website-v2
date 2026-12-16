import { parse } from 'parse5'

const ignored = new Set(['script', 'style', 'svg', 'template', 'noscript'])
const attribute = (node, name) => node.attrs.find((attr) => attr.name === name)?.value

export const extract = (html) => {
  const root = parse(html).childNodes.find((node) => node.tagName === 'html')
  const head = root.childNodes.find((node) => node.tagName === 'head')
  const title = head.childNodes.find((node) => node.tagName === 'title')
  const description = head.childNodes.find(
    (node) => node.tagName === 'meta' && attribute(node, 'name') === 'description',
  )
  const lines = [
    `title: ${title?.childNodes[0]?.value ?? ''}`,
    `description: ${description ? (attribute(description, 'content') ?? '') : ''}`,
  ]
  const links = []
  const images = []
  const visit = (node) => {
    if (ignored.has(node.tagName)) return
    if (node.nodeName === '#text') {
      for (const line of node.value.split('\n')) {
        const value = line.replace(/\s+/g, ' ').trim()
        if (value) lines.push(value)
      }
      return
    }
    if (node.tagName === 'a') {
      const href = attribute(node, 'href')
      if (href !== undefined) links.push(`href: ${href}`)
    }
    if (node.tagName === 'img') {
      const alt = attribute(node, 'alt')
      if (alt !== undefined) images.push(`alt: ${alt}`)
    }
    node.childNodes?.forEach(visit)
  }
  visit(root.childNodes.find((node) => node.tagName === 'body'))
  return [...lines, ...links, ...images]
}
