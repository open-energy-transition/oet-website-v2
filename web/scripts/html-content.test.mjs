import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withHeadingIds } from '../src/components/blocks/tableOfContents.ts'
import { extract } from './page-content.mjs'

test('headings keep formatting and get unique anchors from visible text', () => {
  const { html, items } = withHeadingIds(
    `<section><h2 title="A > B" style="text-align: justify" class="old" id="old">Grid <b>&amp;</b><br class="mobile">Power</h2>
    <h3>Grid &amp; Power</h3><h4>Other</h4></section>`,
    ['h2', 'h3'],
  )
  assert.deepEqual(items, [
    { id: 'grid-power', label: 'Grid & Power' },
    { id: 'grid-power-2', label: 'Grid & Power' },
  ])
  assert.ok(html.includes('style="text-align: justify" id="grid-power"'))
  assert.ok(html.includes('<b>&amp;</b><br class="mobile">Power'))
  assert.ok(html.includes('<h3 id="grid-power-2"'))
  assert.ok(html.includes('<h4>Other</h4>'))
  assert.ok(!html.includes('"old"'))
})

test('heading labels ignore non-content nodes and decode text only once', () => {
  const { items } = withHeadingIds(
    '<script>"<h2>Hidden</h2>"</script><h2>A<!-- ignore --><style>hidden</style><script>hidden</script>B &amp;lt;</h2><h2><br></h2>',
    ['h2'],
  )
  assert.deepEqual(items, [{ id: 'ab', label: 'AB &lt;' }])
})

test('compares parsed metadata, visible lines, links and image descriptions in order', () => {
  const html = `<title>Grid &amp; power</title><meta content="A &gt; B" name="description">
    <body><script>hidden</script><style>hidden</style><!-- hidden -->
    <svg><title>hidden</title><a href="/unused">unused</a></svg>
    <template><img alt="unused"></template><noscript>hidden</noscript>
    <p title="A > B">One&nbsp; two<br>Three</p>
    <img alt=""><a href='/a?x=1&amp;y=2'>A &amp;lt;</a><img alt="A &amp; B"></body>`
  assert.deepEqual(extract(html), [
    'title: Grid & power',
    'description: A > B',
    'One two',
    'Three',
    'A &lt;',
    'href: /a?x=1&y=2',
    'alt: ',
    'alt: A & B',
  ])
})

test('handles missing metadata and unclosed script text like an HTML parser', () => {
  assert.deepEqual(extract('<p>Before</p><script>hidden'), ['title: ', 'description: ', 'Before'])
})
