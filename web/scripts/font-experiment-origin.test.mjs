import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assetPath, experimentAssets, fetchPath } from './font-experiment-origin.mjs'

test('resolves stylesheet and font paths against the experiment site', () => {
  const css = assetPath('https://oet-web.vercel.app/styles/home.css')
  assert.equal(css, '/styles/home.css')
  assert.equal(assetPath('../fonts/latin.woff2', css), '/fonts/latin.woff2')
  assert.throws(() => assetPath('https://example.org/theme.css'), /experiment origin/)
  assert.throws(() => assetPath('//example.org/font.woff2', css), /experiment origin/)
})

test('rejects invalid request targets before fetching and disables redirects', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response('ok'))
  for (const path of ['//example.org/file', 'https://example.org', '/\\example.org', 'relative']) {
    assert.throws(() => fetchPath(path), /local path/)
  }
  assert.equal(request.mock.callCount(), 0)
  await fetchPath('/_astro/app.js?v=3')
  assert.deepEqual(request.mock.calls[0].arguments, [
    'https://oet-web.vercel.app/_astro/app.js?v=3',
    { redirect: 'error' },
  ])
})

test('only serves exact assets from the page and its stylesheets', async (t) => {
  const css = `
    @font-face { src: url("../fonts/site-latin-wght-normal.abc.woff2") }
    @font-face { src: url(data:font/woff2;base64,AAAA) }
    body { background: url(./background.webp) }
  `
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(css))
  const { assets, font } = await experimentAssets(`
    <link rel="stylesheet" href="/styles/home.css?v=1">
    <link rel="preload" as="image" imagesrcset="/hero.avif 2x">
    <script src="/app.js"></script>
    <img src="/logo.svg" srcset="/small.webp 400w, /large.webp?dpl=abc 800w">
    <template data-logo-pool><img src="/partner.webp"></template>
    <a href="/news">News</a>
  `)
  assert.equal(font, '/fonts/site-latin-wght-normal.abc.woff2')
  assert.deepEqual([...assets.keys()].sort(), [
    '/app.js',
    font,
    '/hero.avif',
    '/large.webp?dpl=abc',
    '/logo.svg',
    '/partner.webp',
    '/small.webp',
    '/styles/background.webp',
    '/styles/home.css?v=1',
  ])
  for (const path of ['/news', '/app.js?other', '/unknown', '/styles/../app.js']) {
    assert.equal(assets.get(path), undefined)
  }
  assert.equal(request.mock.callCount(), 1)
  await assets.get(font)()
  assert.deepEqual(request.mock.calls[1].arguments, [
    'https://oet-web.vercel.app/fonts/site-latin-wght-normal.abc.woff2',
    { redirect: 'error' },
  ])
})

test('rejects external stylesheets and nested assets before requesting them', async (t) => {
  const request = t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('body { background: url(https://example.org/bg.svg) }'),
  )
  await assert.rejects(
    experimentAssets('<link rel="stylesheet" href="//example.org/main.css">'),
    /experiment origin/,
  )
  assert.equal(request.mock.callCount(), 0)
  await assert.rejects(
    experimentAssets('<link rel="stylesheet" href="/main.css">'),
    /experiment origin/,
  )
  assert.equal(request.mock.callCount(), 1)
})

test('fails explicitly when the stylesheet or the expected font is missing', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response('body {}'))
  await assert.rejects(experimentAssets('<link rel="stylesheet">'), /Expected an asset URL/)
  assert.equal(request.mock.callCount(), 0)
  await assert.rejects(
    experimentAssets('<link rel="stylesheet" href="/home.css">'),
    /Expected one Latin variable font, found 0/,
  )
})
