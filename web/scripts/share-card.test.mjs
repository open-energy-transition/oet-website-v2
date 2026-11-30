import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { renderShareCard, shareCardSize, shareCardVersion } from '../src/lib/shareCard.ts'

const solid = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: '#9b112e' } })
    .png()
    .toBuffer()

const picture = await solid(1600, 900)

const rendered = async (source, headline) =>
  sharp(await renderShareCard(source, headline)).metadata()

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
    renderShareCard(picture, 'Team'),
    renderShareCard(picture, 'Career'),
  ])
  assert.ok(!first.equals(second))
})

test('rejects a headline that does not fit', async () => {
  await assert.rejects(renderShareCard(picture, 'grid '.repeat(200).trim()), /headline is too long/)
  await assert.rejects(renderShareCard(picture, 'x'.repeat(120)), /headline is too long/)
})

test('rejects a picture that cannot be read', async () => {
  await assert.rejects(renderShareCard(Buffer.from('not a picture'), 'Team'))
})

test('gives the template a stable version', async () => {
  assert.match(await shareCardVersion(), /^[0-9a-f]{64}$/)
  assert.equal(await shareCardVersion(), await shareCardVersion())
})
