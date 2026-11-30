import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'

const [origin, output] = process.argv.slice(2)
if (!origin || !output) {
  console.error('Usage: node scripts/check-share-cards.mjs <origin> <output directory>')
  process.exit(1)
}

const read = async (path) => {
  const response = await fetch(new URL(path, origin))
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return response
}

const locations = async (path) =>
  [...(await (await read(path)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url).pathname,
  )

const sitemaps = await locations('/sitemap-index.xml')
const routes = (await Promise.all(sitemaps.map(locations))).flat().sort()
if (routes.length === 0) throw new Error('The sitemap lists no page')

const collapse = (text) => text.replace(/\s+/g, ' ').trim()
const fileName = (route) => (route === '/' ? 'home' : route.slice(1).replaceAll('/', '--'))

const check = async (page, route) => {
  await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded' })
  const found = await page.evaluate(() => {
    const only = (selector) => {
      const elements = [...document.querySelectorAll(selector)]
      if (elements.length !== 1) throw new Error(`${elements.length} of ${selector}`)
      return elements[0]
    }
    const meta = (key) => only(`meta[property="${key}"], meta[name="${key}"]`).content
    return {
      headline: only('h1').innerText,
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
  const url = new URL(found.image)
  const response = await read(`${url.pathname}${url.search}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  const { width, height, format } = await sharp(bytes).metadata()
  await sharp(bytes)
    .png()
    .toFile(join(output, `${fileName(route)}.png`))
  const expected = {
    'public image origin': [url.origin, new URL(found.canonical).origin],
    'served type': [response.headers.get('content-type'), 'image/jpeg'],
    'image format': [format, 'jpeg'],
    'image size': [`${width}x${height}`, '1200x630'],
    'declared type': [found.type, 'image/jpeg'],
    'declared size': [`${found.width}x${found.height}`, '1200x630'],
    'visible headline': [found.alt, collapse(found.headline)],
    'twitter card': [found.twitterCard, 'summary_large_image'],
    'twitter image': [found.twitterImage, found.image],
    'twitter alt': [found.twitterAlt, found.alt],
  }
  const problems = Object.entries(expected)
    .filter(([, [actual, wanted]]) => actual !== wanted)
    .map(([what, [actual, wanted]]) => `${what}: got "${actual}", expected "${wanted}"`)
  return { route, headline: found.alt, image: found.image, bytes: bytes.length, problems }
}

await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []
for (const route of routes) {
  try {
    results.push(await check(page, route))
  } catch (error) {
    results.push({ route, problems: [error.message] })
  }
}
await browser.close()

for (const { route, headline, image, bytes, problems } of results) {
  console.log(`${problems.length === 0 ? 'ok  ' : 'FAIL'} ${route}`)
  if (image) console.log(`     "${headline}" ${Math.round(bytes / 1024)} kB ${image}`)
  for (const problem of problems) console.log(`     ${problem}`)
}
const failed = results.filter(({ problems }) => problems.length > 0)
console.log(`${results.length} pages, ${failed.length} failed`)
if (failed.length > 0) process.exit(1)
