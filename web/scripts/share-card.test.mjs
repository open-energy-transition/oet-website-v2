import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { renderShareCard, shareCardSize, shareCardVersion } from '../src/lib/shareCard.ts'
import { shareOrigin } from '../src/lib/shareOrigin.ts'

const solid = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: '#9b112e' } })
    .png()
    .toBuffer()

const picture = await solid(1600, 900)

const card = (headline) => ({ headline, label: null, fit: 'cover' })

const rendered = async (source, headline) =>
  sharp(await renderShareCard(source, card(headline))).metadata()

const pixel = async (source, left, top) => {
  const { data } = await sharp(source)
    .extract({ left, top, width: 1, height: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true })
  return [...data]
}

const near = (actual, expected) =>
  actual.every((value, index) => Math.abs(value - expected[index]) <= 12)

test('renders a 1200 x 630 JPEG for short, long and special headlines', async () => {
  const headlines = [
    'Team',
    'Grids & <markets> "now"',
    'Zürich – São Paulo’s grid',
    'grid '.repeat(50),
  ]
  for (const headline of headlines) {
    const { width, height, format } = await rendered(picture, headline.trim())
    assert.deepEqual({ width, height, format }, { ...shareCardSize, format: 'jpeg' })
  }
})

test('enlarges a small portrait picture to the full card', async () => {
  const { width, height } = await rendered(await solid(300, 500), 'Team')
  assert.deepEqual({ width, height }, shareCardSize)
})

test('draws the headline that it is given', async () => {
  const [first, second] = await Promise.all([
    renderShareCard(picture, card('Team')),
    renderShareCard(picture, card('Career')),
  ])
  assert.ok(!first.equals(second))
})

test('draws a different card for every label', async () => {
  const cards = await Promise.all(
    [null, 'Blogs', 'Reports'].map((label) =>
      renderShareCard(picture, { ...card('Our publications'), label }),
    ),
  )
  assert.equal(new Set(cards.map((bytes) => bytes.toString('base64'))).size, cards.length)
})

test('leaves room for the label above a long headline', async () => {
  const headline = 'grid '.repeat(40).trim()
  const { width, height } = await sharp(
    await renderShareCard(picture, { headline, label: 'Academic Publications', fit: 'cover' }),
  ).metadata()
  assert.deepEqual({ width, height }, shareCardSize)
})

test('rejects a label that does not fit', async () => {
  await assert.rejects(
    renderShareCard(picture, { ...card('Team'), label: 'x'.repeat(80) }),
    /label is too long/,
  )
})

test('shows all four corners of a contained poster', async () => {
  const red = [255, 0, 0]
  const poster = await sharp({
    create: { width: 1600, height: 900, channels: 3, background: '#00ff00' },
  })
    .composite(
      ['northwest', 'northeast', 'southwest', 'southeast'].map((gravity) => ({
        input: { create: { width: 160, height: 160, channels: 3, background: '#ff0000' } },
        gravity,
      })),
    )
    .png()
    .toBuffer()
  const corners = [
    [670, 155],
    [1150, 155],
    [670, 415],
    [1150, 415],
  ]
  const redCorners = async (fit) => {
    const source = await renderShareCard(poster, { headline: 'Webinar', label: null, fit })
    const pixels = await Promise.all(corners.map(([left, top]) => pixel(source, left, top)))
    return pixels.filter((value) => near(value, red)).length
  }
  assert.equal(await redCorners('contain'), 4)
  assert.equal(await redCorners('cover'), 0)
})

test('rejects a headline that does not fit', async () => {
  await assert.rejects(
    renderShareCard(picture, card('grid '.repeat(200).trim())),
    /headline is too long/,
  )
  await assert.rejects(renderShareCard(picture, card('x'.repeat(120))), /headline is too long/)
})

test('rejects a picture that cannot be read', async () => {
  await assert.rejects(renderShareCard(Buffer.from('not a picture'), card('Team')))
})

test('gives the template a stable version', async () => {
  assert.match(await shareCardVersion(), /^[0-9a-f]{64}$/)
  assert.equal(await shareCardVersion(), await shareCardVersion())
})

const deployment = {
  dev: false,
  page: new URL('http://localhost:4322/organization/team'),
  site: new URL('https://www.example.org'),
  environment: {},
}

test('serves the card from the development server', () => {
  assert.equal(shareOrigin({ ...deployment, dev: true }), 'http://localhost:4322')
})

test('serves the card from its own preview deployment', () => {
  const environment = { VERCEL_ENV: 'preview', VERCEL_URL: 'web-abc123-team.vercel.app' }
  assert.equal(shareOrigin({ ...deployment, environment }), 'https://web-abc123-team.vercel.app')
})

test('rejects a preview deployment without a URL', () => {
  assert.throws(
    () => shareOrigin({ ...deployment, environment: { VERCEL_ENV: 'preview' } }),
    /VERCEL_URL is not set/,
  )
})

test('serves the card from the site in production and in other builds', () => {
  const production = { VERCEL_ENV: 'production', VERCEL_URL: 'web-abc123-team.vercel.app' }
  assert.equal(shareOrigin({ ...deployment, environment: production }), 'https://www.example.org')
  assert.equal(shareOrigin(deployment), 'https://www.example.org')
  assert.throws(() => shareOrigin({ ...deployment, site: undefined }), /site is not configured/)
})
