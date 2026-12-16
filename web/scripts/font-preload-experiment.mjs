import { createServer } from 'node:http'
import { assetPath, fetchPath, isLocalPath } from './font-experiment-origin.mjs'

const response = await fetchPath('/')
if (!response.ok) throw new Error(`Home answered ${response.status}`)
const html = await response.text()
const styles = [...html.matchAll(/href="([^"]+\.css)"/g)].map((match) => match[1])
const fonts = new Set()
for (const style of styles) {
  const path = assetPath(style)
  const stylesheet = await fetchPath(path)
  if (!stylesheet.ok) throw new Error(`Stylesheet answered ${stylesheet.status}`)
  const css = await stylesheet.text()
  for (const match of css.matchAll(/url\(([^)]+latin-wght-normal[^)]+\.woff2)\)/g))
    fonts.add(assetPath(match[1].replaceAll('"', '').replaceAll("'", ''), path))
}
if (fonts.size !== 1) throw new Error(`Expected one Latin variable font, found ${fonts.size}`)
const [font] = fonts
const preloaded = html.replace(
  '</head>',
  `<link rel="preload" as="font" type="font/woff2" crossorigin href="${font}"></head>`,
)
createServer(async (request, reply) => {
  if (!isLocalPath(request.url)) {
    reply.writeHead(400)
    reply.end('Expected a local path')
    return
  }
  if (request.url === '/baseline' || request.url === '/preload') {
    reply.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    reply.end(request.url === '/preload' ? preloaded : html)
    return
  }
  try {
    const upstream = await fetchPath(request.url)
    const headers = Object.fromEntries(upstream.headers)
    delete headers['content-encoding']
    delete headers['content-length']
    reply.writeHead(upstream.status, headers)
    reply.end(Buffer.from(await upstream.arrayBuffer()))
  } catch (error) {
    console.error(error)
    reply.writeHead(502)
    reply.end('Upstream request failed')
  }
}).listen(4390, '127.0.0.1', () => console.log(`Font experiment ready: ${font}`))
