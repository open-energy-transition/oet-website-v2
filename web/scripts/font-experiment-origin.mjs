import { parse } from 'parse5'

const origin = 'https://oet-web.vercel.app'

export const isLocalPath = (path) =>
  path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')

export const assetPath = (reference, base = '/') => {
  const url = new URL(reference, origin + base)
  if (url.origin !== origin || url.username || url.password || !isLocalPath(url.pathname))
    throw new Error('Expected an asset on the experiment origin')
  return url.pathname + url.search
}

export const fetchPath = (path) => {
  if (!isLocalPath(path)) throw new Error('Expected a local path')
  return fetch(`${origin}/${path.slice(1)}`, { redirect: 'error' })
}

export const experimentAssets = async (html) => {
  const assets = new Map()
  const styles = new Set()
  const fonts = new Set()

  const register = (reference, base) => {
    if (!reference) throw new Error('Expected an asset URL')
    const path = assetPath(reference, base)
    assets.set(path, () => fetchPath(path))
    return path
  }

  const visit = (node) => {
    if (node.tagName === 'link') {
      const { rel, href } = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]))
      if (rel === 'stylesheet') styles.add(register(href))
      if (href && ['icon', 'preload', 'modulepreload'].includes(rel)) register(href)
    }
    for (const { name, value } of node.attrs ?? []) {
      if (name === 'src' || name === 'poster') register(value)
      if (name === 'srcset' || name === 'imagesrcset') {
        for (const candidate of value.split(',')) register(candidate.trim().split(/\s+/, 1)[0])
      }
    }
    if (node.tagName === 'template') visit(node.content)
    node.childNodes?.forEach(visit)
  }
  visit(parse(html))

  for (const path of styles) {
    const stylesheet = await fetchPath(path)
    if (!stylesheet.ok) throw new Error(`Stylesheet answered ${stylesheet.status}`)
    const css = await stylesheet.text()
    for (const [, reference] of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      if (reference.startsWith('data:') || reference.startsWith('#')) continue
      const asset = register(reference, path)
      if (/latin-wght-normal[^/]*\.woff2(?:\?|$)/.test(asset)) fonts.add(asset)
    }
  }
  if (fonts.size !== 1) throw new Error(`Expected one Latin variable font, found ${fonts.size}`)
  const [font] = fonts
  return { assets, font }
}
