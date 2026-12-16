import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodeEmail, encodeEmail } from '../src/lib/emailCode.ts'
import { protectEmails } from '../src/lib/protectEmails.ts'

const codes = (html) => [...html.matchAll(/data-email="([^"]+)"/g)].map((match) => match[1])

test('hides the address of a mailto link and keeps its query', () => {
  const html = protectEmails(
    '<a class="x" href="mailto:a.b@oet.org?subject=Hi&#38;cc=c@oet.org">Mail</a>',
  )
  assert.ok(!html.includes('@'))
  assert.ok(html.includes('href="#email"'))
  assert.deepEqual(codes(html).map(decodeEmail), ['a.b@oet.org?subject=Hi&cc=c@oet.org'])
})

test('keeps an address that the CMS already encoded', () => {
  const html = protectEmails(`<a href="email:${encodeEmail('a.b@oet.org')}">Mail</a>`)
  assert.ok(html.includes('href="#email"'))
  assert.deepEqual(codes(html).map(decodeEmail), ['a.b@oet.org'])
})

test('encodes characters outside Latin-1', () => {
  const target = 'łukasz@oet.org?subject=Hi – there'
  assert.equal(decodeEmail(encodeEmail(target)), target)
  assert.equal(encodeEmail('a.b@oet.org'), btoa('gro.teo@b.a'))
})

test('hides addresses in text and keeps a full stop after them', () => {
  const html = protectEmails('<p>Write to a.b@oet.org.</p>')
  assert.ok(!html.includes('@'))
  assert.ok(html.endsWith('a.b [at] oet.org</span>.</p>'))
  assert.deepEqual(codes(html).map(decodeEmail), ['a.b@oet.org'])
})

test('leaves scripts, titles, comments, other attributes and other links alone', () => {
  const html =
    '<!-- it\'s a@b.org --><title>a@b.org</title><script>const x = \'a@b.org\'</script><a class="[&#38;>*+*]:mt-1" href="https://b.org/@me">me</a>'
  assert.equal(protectEmails(html), html)
})
