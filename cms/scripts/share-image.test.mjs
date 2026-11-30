import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { isTurnedByExif } from '../src/fields/exifOrientation.ts'
import { shareFileProblem, shareImageProblem } from '../src/fields/shareImageRules.ts'
import { readMediaFile } from '../src/mediaFile.ts'

const picture = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: '#229955' } })

const photo = (format, orientation, width = 1200, height = 630) =>
  picture(width, height).withMetadata({ orientation }).toFormat(format).toBuffer()

const plain = (format) => picture(1200, 630).toFormat(format).toBuffer()

const exif = (order, orientation) => {
  const tiff = Buffer.alloc(26)
  const u16 = (value, at) =>
    order === 'II' ? tiff.writeUInt16LE(value, at) : tiff.writeUInt16BE(value, at)
  const u32 = (value, at) =>
    order === 'II' ? tiff.writeUInt32LE(value, at) : tiff.writeUInt32BE(value, at)
  tiff.write(order, 'latin1')
  u16(42, 2)
  u32(8, 4)
  u16(1, 8)
  u16(0x0112, 10)
  u16(3, 12)
  u32(1, 14)
  u16(orientation, 18)
  return tiff
}

const withSegment = (jpeg, body) => {
  const header = Buffer.from([0xff, 0xe1, 0, 0])
  header.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([jpeg.subarray(0, 2), header, body, jpeg.subarray(2)])
}

const withExif = (jpeg, tiff) =>
  withSegment(jpeg, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]))

test('accepts pictures that are not turned', async () => {
  for (const format of ['jpeg', 'png']) {
    assert.equal(isTurnedByExif(await plain(format)), false)
    assert.equal(isTurnedByExif(await photo(format, 1)), false)
  }
  const jpeg = await plain('jpeg')
  assert.equal(isTurnedByExif(withExif(jpeg, exif('II', 0))), false)
  const progressive = await picture(1200, 630).jpeg({ progressive: true }).toBuffer()
  assert.equal(isTurnedByExif(progressive), false)
})

test('finds every turned or mirrored picture', async () => {
  for (const format of ['jpeg', 'png'])
    for (const orientation of [2, 3, 4, 5, 6, 7, 8]) {
      assert.equal(isTurnedByExif(await photo(format, orientation)), true)
      assert.equal(isTurnedByExif(await photo(format, orientation, 630, 1200)), true)
    }
})

test('reads both byte orders, every EXIF segment and unknown orientations', async () => {
  const jpeg = await plain('jpeg')
  for (const order of ['II', 'MM']) {
    assert.equal(isTurnedByExif(withExif(jpeg, exif(order, 1))), false)
    assert.equal(isTurnedByExif(withExif(jpeg, exif(order, 6))), true)
    assert.equal(isTurnedByExif(withExif(jpeg, exif(order, 9))), true)
  }
  assert.equal(isTurnedByExif(withExif(withExif(jpeg, exif('II', 6)), exif('II', 1))), true)
  const xmp = Buffer.from('http://ns.adobe.com/xap/1.0/ <x/>', 'latin1')
  assert.equal(isTurnedByExif(withSegment(withExif(jpeg, exif('MM', 8)), xmp)), true)
})

test('refuses files it cannot read', async () => {
  const jpeg = await plain('jpeg')
  const png = await plain('png')
  for (const file of [
    Buffer.alloc(0),
    Buffer.from('not a picture'),
    jpeg.subarray(0, 100),
    png.subarray(0, 40),
    withExif(jpeg, Buffer.from('XX\0\0\0\0\0\0', 'latin1')),
    withExif(jpeg, exif('II', 6).subarray(0, 15)),
    await picture(1200, 630).webp().toBuffer(),
  ])
    assert.throws(() => isTurnedByExif(file))
})

const media = {
  filename: 'map.jpg',
  mimeType: 'image/jpeg',
  filesize: 90_000,
  width: 1200,
  height: 630,
  alt: 'Map',
}

test('checks the recorded type, size, shape and alternative text', () => {
  assert.equal(shareImageProblem(media), null)
  assert.equal(shareImageProblem({ ...media, height: 627 }), null)
  assert.equal(shareImageProblem({ ...media, width: 2400, height: 1260 }), null)
  assert.match(shareImageProblem({ ...media, width: 630, height: 1200 }), /630 × 1200/)
  assert.match(shareImageProblem({ ...media, height: 675 }), /1200 × 675/)
  assert.match(shareImageProblem({ ...media, alt: ' ' }), /alternative text/)
  assert.match(shareFileProblem({ ...media, mimeType: 'image/webp' }), /JPEG or PNG/)
  assert.match(shareFileProblem({ ...media, filesize: 5_000_001 }), /5 MB/)
})

test('accepts only file names that the website can serve', () => {
  const problem = (filename, mimeType = 'image/jpeg') =>
    shareFileProblem({ ...media, filename, mimeType })
  for (const name of ['map.jpg', 'map.jpeg', 'Map of Europe (1).jpg', 'Über-grün.jpg', 'v1.2.jpg'])
    assert.equal(problem(name), null)
  assert.equal(problem('map.png', 'image/png'), null)
  for (const name of [
    'map.JPG',
    'map.jfif',
    'map',
    'mapjpg',
    'a#b.jpg',
    '50%.jpg',
    'map.png',
    undefined,
  ])
    assert.match(problem(name), /ends in .jpg/)
  assert.match(problem('map.jpg', 'image/png'), /ends in .png/)
})

const request = (upload) => ({ payload: { collections: { media: { config: { upload } } } } })

test('reads the stored file from the disk', async () => {
  const staticDir = await mkdtemp(join(tmpdir(), 'share-image-'))
  try {
    const file = await photo('jpeg', 6)
    await writeFile(join(staticDir, 'photo.jpg'), file)
    const doc = { id: 1, filename: 'photo.jpg', url: 'http://localhost:1/photo.jpg' }
    const req = request({ disableLocalStorage: false, staticDir })
    assert.deepEqual(await readMediaFile(doc, req), file)
    await assert.rejects(readMediaFile({ ...doc, filename: 'missing.jpg' }, req), /ENOENT/)
  } finally {
    await rm(staticDir, { recursive: true })
  }
})

test('reads the stored file from the storage URL', async () => {
  const file = await photo('jpeg', 6)
  const server = createServer(({ url }, response) => {
    response.statusCode = url === '/photo%20one.jpg' ? 200 : 404
    response.end(file)
  })
  await new Promise((resolve) => server.listen(0, resolve))
  try {
    const url = `http://localhost:${server.address().port}/photo%20one.jpg`
    const doc = { id: 1, filename: 'photo one.jpg', url }
    const req = request({ disableLocalStorage: true })
    assert.deepEqual(await readMediaFile(doc, req), file)
    await assert.rejects(readMediaFile({ ...doc, url: `${url}x` }, req), /answered 404/)
  } finally {
    server.close()
  }
})
