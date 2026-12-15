import { parseFragment, serialize, type DefaultTreeAdapterTypes } from 'parse5'

export interface TocItem {
  id: string
  label: string
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&[a-z]+;/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const text = (node: DefaultTreeAdapterTypes.ChildNode): string => {
  if ('value' in node) return node.value
  if (!('tagName' in node) || ['script', 'style', 'template', 'noscript'].includes(node.tagName))
    return ''
  return node.tagName === 'br' ? ' ' : node.childNodes.map(text).join('')
}

export const headingId = (label: string) => slugify(label)

type HeadingTag = 'h2' | 'h3' | 'h4'

export const withHeadingIds = (
  html: string,
  tags: HeadingTag[],
): { html: string; items: TocItem[] } => {
  const items: TocItem[] = []
  const counts = new Map<string, number>()
  const fragment = parseFragment(html)
  const visit = (parent: DefaultTreeAdapterTypes.ParentNode) => {
    for (const node of parent.childNodes) {
      if (!('tagName' in node)) continue
      if (!tags.some((tag) => tag === node.tagName)) {
        visit(node)
        continue
      }
      const label = text(node).replace(/\s+/g, ' ').trim()
      const base = slugify(label)
      if (base === '') continue
      const count = (counts.get(base) ?? 0) + 1
      counts.set(base, count)
      const id = count === 1 ? base : `${base}-${count}`
      items.push({ id, label })
      node.attrs = node.attrs.filter(({ name }) => name !== 'id' && name !== 'class')
      node.attrs.push(
        { name: 'id', value: id },
        { name: 'class', value: 'scroll-mt-[38px] lg:scroll-mt-[18px]' },
      )
    }
  }
  visit(fragment)
  return { html: items.length ? serialize(fragment) : html, items }
}
