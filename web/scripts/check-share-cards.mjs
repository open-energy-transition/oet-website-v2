import { createHash } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { loadOverrides, repeatedCards } from './share-overrides.mjs'

const [origin, output, imageOrigin, cms] = process.argv.slice(2)
if (!origin || !output || !imageOrigin || !cms) {
  console.error(
    'Usage: node scripts/check-share-cards.mjs <origin> <output directory> <og:image origin> <CMS origin>',
  )
  process.exit(1)
}

const read = async (path) => {
  const response = await fetch(new URL(path, origin))
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return response
}

const locations = async (path) =>
  [...(await (await read(path)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url),
  )

const sitemaps = await locations('/sitemap-index.xml')
const publicUrls = (await Promise.all(sitemaps.map(({ pathname }) => locations(pathname))))
  .flat()
  .sort((a, b) => a.pathname.localeCompare(b.pathname))
if (publicUrls.length === 0) throw new Error('The sitemap lists no page')

const overrides = await loadOverrides(cms)
const publicRoutes = new Set(publicUrls.map(({ pathname }) => pathname))
const unused = [...overrides.keys()].filter((route) => !publicRoutes.has(route))
if (unused.length > 0)
  console.log(`Share images of pages that are not public: ${unused.join(', ')}`)

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

const automaticCard = (alt) => ({
  type: 'image/jpeg',
  format: 'jpeg',
  size: '1200x630',
  alt,
  hash: null,
})

const uploadedImage = async ({ url, mimeType, width, height, alt }) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return {
    type: mimeType,
    format: mimeType.replace('image/', ''),
    size: `${width}x${height}`,
    alt: alt.trim(),
    hash: digest(Buffer.from(await response.arrayBuffer())),
  }
}

const collapse = (text) => text.replace(/\s+/g, ' ').trim()
const fileName = (route) => (route === '/' ? 'home' : route.slice(1).replaceAll('/', '--'))

const check = async (page, { href: publicUrl, pathname: route }) => {
  await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded' })
  const found = await page.evaluate(() => {
    const only = (selector) => {
      const elements = [...document.querySelectorAll(selector)]
      if (elements.length !== 1) throw new Error(`${elements.length} of ${selector}`)
      return elements[0]
    }
    const meta = (key) => only(`meta[property="${key}"], meta[name="${key}"]`).content
    const path = ({ pathname }) => pathname.replace(/(.)\/$/, '$1')
    const tabs = [
      ...document.querySelectorAll('main nav li:not(:first-child) > a[aria-current="true"]'),
    ]
    const tab = tabs.find((link) => path(link) === path(location))
    return {
      headline: only('h1').innerText,
      label: tab === undefined ? null : tab.innerText,
      title: meta('og:title'),
      pageUrl: meta('og:url'),
      canonical: only('link[rel="canonical"]').href,
      image: meta('og:image'),
      type: meta('og:image:type'),
      width: meta('og:image:width'),
      height: meta('og:image:height'),
      alt: meta('og:image:alt'),
      twitterCard: meta('twitter:card'),
      twitterImage: meta('twitter:image'),
      twitterAlt: meta('twitter:image:alt'),
    }
  })
  const headline = collapse(found.headline)
  const text = found.label === null ? headline : `${collapse(found.label)}: ${headline}`
  const override = overrides.get(route)
  const wanted = override === undefined ? automaticCard(text) : await uploadedImage(override)
  const url = new URL(found.image)
  const response = await read(`${url.pathname}${url.search}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  const { width, height, format } = await sharp(bytes).metadata()
  await sharp(bytes)
    .png()
    .toFile(join(output, `${fileName(route)}.png`))
  const hash = digest(bytes)
  const expected = {
    canonical: [found.canonical, publicUrl],
    'page URL': [found.pageUrl, publicUrl],
    'image origin': [url.origin, new URL(imageOrigin).origin],
    'served type': [response.headers.get('content-type'), wanted.type],
    'image format': [format, wanted.format],
    'image size': [`${width}x${height}`, wanted.size],
    'declared type': [found.type, wanted.type],
    'declared size': [`${found.width}x${found.height}`, wanted.size],
    'alternative text': [found.alt, wanted.alt],
    'uploaded file': [wanted.hash === null ? null : hash, wanted.hash],
    'twitter card': [found.twitterCard, 'summary_large_image'],
    'twitter image': [found.twitterImage, found.image],
    'twitter alt': [found.twitterAlt, found.alt],
  }
  const problems = Object.entries(expected)
    .filter(([, [actual, right]]) => actual !== right)
    .map(([what, [actual, right]]) => `${what}: got "${actual}", expected "${right}"`)
  return {
    route,
    title: found.title,
    text: found.alt,
    image: found.image,
    override: override !== undefined,
    hash,
    bytes: bytes.length,
    problems,
  }
}

await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []
for (const publicUrl of publicUrls) {
  try {
    results.push(await check(page, publicUrl))
  } catch (error) {
    results.push({ route: publicUrl.pathname, problems: [error.message] })
  }
}
await browser.close()

const repeated = repeatedCards(results.filter(({ image }) => image !== undefined))
for (const { route, problems } of results) {
  const same = repeated.get(route)
  if (same !== undefined) problems.push(`same card on ${same.join(', ')}`)
}

for (const { route, title, text, image, override, bytes, problems } of results) {
  const source = override ? ' (share image from the CMS)' : ''
  console.log(`${problems.length === 0 ? 'ok  ' : 'FAIL'} ${route}${source}`)
  if (image) console.log(`     "${title}"\n     "${text}" ${Math.round(bytes / 1024)} kB ${image}`)
  for (const problem of problems) console.log(`     ${problem}`)
}
const failed = results.filter(({ problems }) => problems.length > 0)
const own = results.filter(({ override }) => override)
console.log(
  `${results.length} pages, ${own.length} with a share image from the CMS, ${failed.length} failed`,
)
if (failed.length > 0) process.exit(1)
