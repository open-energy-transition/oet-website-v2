import assert from 'node:assert/strict'
import { test } from 'node:test'
import { imageMetadata } from 'astro/assets/utils'
import sharp from 'sharp'
import { shareImageTags } from '../src/lib/shareImage.ts'
import { shareOrigin } from '../src/lib/shareOrigin.ts'
import { shareProblems } from './share-images.mjs'

const origin = 'https://www.example.org'

const shareImage = (image, alt = 'Grid map of Europe') => ({
  image: { src: '/_astro/share.abc.png', width: 1200, height: 630, format: 'png', ...image },
  alt,
  what: 'home page share image',
})

test('describes the uploaded file as it is', () => {
  assert.deepEqual(shareImageTags(shareImage({}), origin), {
    url: 'https://www.example.org/_astro/share.abc.png',
    type: 'image/png',
    alt: 'Grid map of Europe',
    width: 1200,
    height: 630,
  })
  const large = shareImageTags(shareImage({ width: 2400, height: 1260, format: 'jpg' }), origin)
  assert.deepEqual([large.type, large.width, large.height], ['image/jpeg', 2400, 1260])
  assert.equal(shareImageTags(shareImage({ format: 'jpeg', height: 627 }), origin).height, 627)
})

test('rejects other formats', () => {
  for (const format of ['webp', 'avif', 'gif', 'svg'])
    assert.throws(
      () => shareImageTags(shareImage({ format }), origin),
      /home page share image: .*PNG/,
    )
})

test('rejects pictures that are too small or have another shape', () => {
  for (const [width, height] of [
    [1199, 630],
    [600, 315],
    [1200, 675],
    [1200, 1200],
    [1600, 800],
  ])
    assert.throws(
      () => shareImageTags(shareImage({ width, height }), origin),
      /1200 x 630 or larger/,
    )
})

const photo = async (width, height, orientation) => {
  const picture = sharp({ create: { width, height, channels: 3, background: '#229955' } })
  const turned = orientation === null ? picture : picture.withMetadata({ orientation })
  return shareImage(await imageMetadata(await turned.jpeg().toBuffer(), 'photo.jpg'))
}

test('accepts ordinary photos as Astro reads them', async () => {
  for (const orientation of [null, 1]) {
    const { width, height } = shareImageTags(await photo(1200, 630, orientation), origin)
    assert.deepEqual([width, height], [1200, 630])
  }
})

test('rejects photos that are stored turned', async () => {
  for (const orientation of [2, 3, 4, 5, 6, 7, 8])
    for (const [width, height] of [
      [1200, 630],
      [630, 1200],
    ]) {
      const share = await photo(width, height, orientation)
      assert.throws(() => shareImageTags(share, origin), /stored turned .*orientation/)
    }
})

test('rejects an empty alternative text', () => {
  assert.throws(() => shareImageTags(shareImage({}, ' '), origin), /alternative text is empty/)
})

const deployment = {
  dev: false,
  page: new URL('http://localhost:4322/organization/team'),
  site: new URL('https://www.example.org'),
  environment: {},
}

test('serves the picture from the development server', () => {
  assert.equal(shareOrigin({ ...deployment, dev: true }), 'http://localhost:4322')
})

test('serves the picture from its own preview deployment', () => {
  const environment = { VERCEL_ENV: 'preview', VERCEL_URL: 'web-abc123-team.vercel.app' }
  assert.equal(shareOrigin({ ...deployment, environment }), 'https://web-abc123-team.vercel.app')
})

test('rejects a preview deployment without a URL', () => {
  assert.throws(
    () => shareOrigin({ ...deployment, environment: { VERCEL_ENV: 'preview' } }),
    /VERCEL_URL is not set/,
  )
})

test('serves the picture from the site in production and in other builds', () => {
  const production = { VERCEL_ENV: 'production', VERCEL_URL: 'web-abc123-team.vercel.app' }
  assert.equal(shareOrigin({ ...deployment, environment: production }), 'https://www.example.org')
  assert.equal(shareOrigin(deployment), 'https://www.example.org')
  assert.throws(() => shareOrigin({ ...deployment, site: undefined }), /site is not configured/)
})

const publicUrl = 'https://www.example.org/organization/team'

const textTags = [
  ['description', 'The people of OET'],
  ['og:title', 'Team'],
  ['og:description', 'The people of OET'],
  ['og:url', publicUrl],
]

const url = 'https://www.example.org/_astro/link-preview.abc.jpg'

const imageTags = [
  ['og:image', url],
  ['og:image:type', 'image/jpeg'],
  ['og:image:width', '1200'],
  ['og:image:height', '630'],
  ['og:image:alt', 'Grid map'],
  ['twitter:image', url],
  ['twitter:image:alt', 'Grid map'],
]

const imagePage = {
  title: 'Team',
  canonicals: [publicUrl],
  imageLinks: 0,
  tags: [...textTags, ['twitter:card', 'summary_large_image'], ...imageTags],
  structured: ['{"@type":"Organization","name":"OET"}'],
}

const file = { origin, type: 'image/jpeg', format: 'jpeg', width: 1200, height: 630, hash: 'abc' }
const wanted = { ...file, alt: 'Grid map' }

test('accepts a page only when it serves the link preview image with all its tags', () => {
  const problems = (change) =>
    shareProblems({ found: imagePage, publicUrl, wanted, served: file, ...change })
  assert.deepEqual(problems({}), [])
  assert.match(problems({ served: { ...file, hash: 'other' } }).join(), /served hash/)
  assert.match(
    problems({ served: { ...file, origin: 'https://other.org' } }).join(),
    /served origin/,
  )
  const textOnly = { ...imagePage, tags: [...textTags, ['twitter:card', 'summary']] }
  assert.match(problems({ found: textOnly, served: null }).join(), /image tags/)
  assert.match(problems({ found: textOnly, served: null }).join(), /twitter:card/)
  const twice = { ...imagePage, tags: [...imagePage.tags, ['og:image', url]] }
  assert.match(problems({ found: twice }).join(), /image tags/)
  assert.match(problems({ wanted: { ...wanted, alt: 'Map' } }).join(), /og:image:alt/)
})

test('rejects pages with other pictures or missing texts', () => {
  const problems = (page) =>
    shareProblems({ found: { ...imagePage, ...page }, publicUrl, wanted, served: file })
  assert.match(problems({ imageLinks: 1 }).join(), /picture links/)
  assert.match(problems({ structured: ['{"logo":"/logo.png"}'] }).join(), /structured data/)
  assert.match(problems({ tags: imagePage.tags.slice(1) }).join(), /description/)
  assert.match(problems({ canonicals: [`${origin}/`] }).join(), /canonical/)
})
