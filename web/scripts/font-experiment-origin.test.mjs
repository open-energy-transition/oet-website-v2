import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assetPath, fetchPath } from './font-experiment-origin.mjs'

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
