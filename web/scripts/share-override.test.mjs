import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { overrideImage } from '../src/lib/shareOverride.ts'
import { loadOverrides, repeatedCards } from './share-overrides.mjs'

const origin = 'https://www.example.org'

const override = (image, alt = 'Grid map of Europe') => ({
  image: { src: '/_astro/share.abc.png', width: 1200, height: 630, format: 'png', ...image },
  alt,
  what: 'home page share image',
})

test('describes the uploaded file as it is', () => {
  assert.deepEqual(overrideImage(override({}), origin), {
    url: 'https://www.example.org/_astro/share.abc.png',
    type: 'image/png',
    alt: 'Grid map of Europe',
    width: 1200,
    height: 630,
  })
  const large = overrideImage(override({ width: 2400, height: 1260, format: 'jpg' }), origin)
  assert.deepEqual([large.type, large.width, large.height], ['image/jpeg', 2400, 1260])
  assert.equal(overrideImage(override({ format: 'jpeg', height: 627 }), origin).height, 627)
})

test('rejects other formats', () => {
  for (const format of ['webp', 'avif', 'gif', 'svg'])
    assert.throws(() => overrideImage(override({ format }), origin), /home page share image: .*PNG/)
})

test('rejects pictures that are too small or have another shape', () => {
  for (const [width, height] of [
    [1199, 630],
    [600, 315],
    [1200, 675],
    [1200, 1200],
    [1600, 800],
  ])
    assert.throws(() => overrideImage(override({ width, height }), origin), /1200 x 630 or larger/)
})

test('rejects an empty alternative text', () => {
  assert.throws(() => overrideImage(override({}, ' '), origin), /alternative text is empty/)
})

test('reports equal automatic cards but not equal share images', () => {
  const card = (route, hash, isOverride) => ({
    route,
    hash,
    image: `${origin}/${hash}.jpg`,
    override: isOverride,
  })
  const cards = [
    card('/', 'shared', true),
    card('/services', 'shared', true),
    card('/organization/team', 'same', false),
    card('/organization/career', 'same', false),
    card('/organization/about', 'own', false),
  ]
  const same = ['/organization/team', '/organization/career']
  assert.deepEqual(
    [...repeatedCards(cards)],
    same.map((route) => [route, same]),
  )
})

const serve = async (answer, run) => {
  const server = createServer(({ url }, response) => {
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify(answer(new URL(url, 'http://localhost').pathname)))
  })
  await new Promise((resolve) => server.listen(0, resolve))
  try {
    return await run(`http://localhost:${server.address().port}`)
  } finally {
    server.close()
  }
}

const empty = {
  shareImage: null,
  shareImageAcademic: null,
  shareImageBlogs: null,
  shareImagePolicyBriefs: null,
  shareImageReports: null,
  meta: { shareImage: null },
  detail: { shareImage: null },
}

test('maps every filled share image to its own page', async () => {
  const media = { url: '/api/media/file/share.png', alt: 'Grid map' }
  const answers = {
    '/api/globals/home-page': { meta: { shareImage: media } },
    '/api/globals/publications-page': { ...empty, shareImageBlogs: media },
    '/api/departments': { docs: [{ slug: 'it', detail: { shareImage: media } }] },
    '/api/tool-categories': { docs: [{ slug: 'data', shareImage: media }] },
  }
  const answer = (path) => {
    if (path in answers) return answers[path]
    return path.startsWith('/api/globals/') ? empty : { docs: [{ slug: 'plain', ...empty }] }
  }
  await serve(answer, async (cms) => {
    const overrides = await loadOverrides(cms)
    assert.deepEqual([...overrides.keys()].sort(), [
      '/',
      '/organization/departments/it',
      '/outputs/blogs',
      '/tools-and-data/data',
    ])
    assert.equal(overrides.get('/').url, `${cms}/api/media/file/share.png`)
  })
})

test('fails when the CMS does not have the field', async () => {
  const answer = (path) => (path.startsWith('/api/globals/') ? { meta: {} } : { docs: [] })
  await serve(answer, (cms) => assert.rejects(loadOverrides(cms), /no share image field/))
})
