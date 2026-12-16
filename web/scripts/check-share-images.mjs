import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { t } from '../src/i18n/ui.ts'
import { shareProblems } from './share-images.mjs'

const [origin, imageOrigin] = process.argv.slice(2)
if (!origin || !imageOrigin) {
  console.error('Usage: node scripts/check-share-images.mjs <origin> <og:image origin>')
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

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

const sourceBytes = readFileSync(new URL('../src/assets/share/link-preview.jpg', import.meta.url))
const source = await sharp(sourceBytes).metadata()
const wanted = {
  origin: new URL(imageOrigin).origin,
  type: 'image/jpeg',
  format: source.format,
  width: source.width,
  height: source.height,
  alt: t('en', 'share.image.alt'),
  hash: digest(sourceBytes),
}

const servedFile = async (image) => {
  const { origin: host, pathname, search } = new URL(image)
  const response = await read(`${pathname}${search}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  const { width, height, format } = await sharp(bytes).metadata()
  const type = response.headers.get('content-type')
  return { origin: host, type, format, width, height, hash: digest(bytes) }
}

const check = async (page, { href: publicUrl, pathname: route }) => {
  await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded' })
  const found = await page.evaluate(() => {
    const all = (selector) => [...document.querySelectorAll(selector)]
    return {
      title: document.title,
      canonicals: all('link[rel="canonical"]').map(({ href }) => href),
      imageLinks: all('link[rel="image_src"], [itemprop="image"]').length,
      tags: all('meta[property], meta[name]').map((meta) => [
        meta.hasAttribute('property') ? meta.getAttribute('property') : meta.name,
        meta.content,
      ]),
      structured: all('script[type="application/ld+json"]').map(({ textContent }) => textContent),
    }
  })
  const tag = found.tags.find(([name]) => name === 'og:image')
  const image = tag === undefined ? null : tag[1]
  const problems = shareProblems({
    found,
    publicUrl,
    wanted,
    served: image === null ? null : await servedFile(image),
  })
  return { route, title: found.title, image, problems }
}

const browser = await chromium.launch()
const page = await browser.newPage({ javaScriptEnabled: false })
const results = []
for (const publicUrl of publicUrls) {
  try {
    results.push(await check(page, publicUrl))
  } catch (error) {
    results.push({ route: publicUrl.pathname, title: null, image: null, problems: [error.message] })
  }
}
await browser.close()

for (const { route, title, image, problems } of results) {
  console.log(`${problems.length === 0 ? 'ok  ' : 'FAIL'} ${route}`)
  if (title !== null) console.log(`     "${title}" ${image === null ? 'no picture' : image}`)
  for (const problem of problems) console.log(`     ${problem}`)
}
const failed = results.filter(({ problems }) => problems.length > 0)
console.log(`${results.length} pages, ${failed.length} failed`)
if (failed.length > 0) process.exit(1)
