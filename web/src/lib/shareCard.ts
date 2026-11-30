import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

export const shareCardSize = { width: 1200, height: 630 }

const files = {
  template: resolve('src/lib/shareCard.ts'),
  font: resolve('src/assets/share/PlusJakartaSans-Medium.ttf'),
  overlay: resolve('src/assets/share/overlay.svg'),
  logo: resolve('src/assets/brand/oet-logo-white.svg'),
}

const margin = 64
const logoWidth = 300
const pictureBox = { left: 560, width: 640, height: 630 }
const headlineBox = { width: 572, height: 384, bottom: 572 }
const fontSizes = [64, 58, 52, 48, 44, 40, 36, 32]
const lineHeight = 0.9
const letterSpacing = -0.01
const textColor = '#ffffff'
const panelColor = '#52091d'

const markupEntities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

const escapeMarkup = (text: string) => text.replace(/[&<>]/g, (char) => markupEntities[char])

const drawHeadline = (headline: string, size: number) => {
  const tracking = Math.round(size * letterSpacing * 1024)
  return sharp({
    text: {
      text: `<span foreground="${textColor}" line_height="${lineHeight}" letter_spacing="${tracking}">${escapeMarkup(headline)}</span>`,
      font: `Plus Jakarta Sans Medium ${size}`,
      fontfile: files.font,
      width: headlineBox.width,
      dpi: 72,
      rgba: true,
      wrap: 'word',
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true })
}

const fitHeadline = async (headline: string) => {
  for (const size of fontSizes) {
    const drawn = await drawHeadline(headline, size)
    if (drawn.info.width <= headlineBox.width && drawn.info.height <= headlineBox.height)
      return drawn
  }
  throw new Error(`Share card: the headline is too long: ${headline}`)
}

export const renderShareCard = async (picture: Uint8Array, headline: string): Promise<Buffer> => {
  const { width, height } = shareCardSize
  const [photo, text, overlay, logo] = await Promise.all([
    sharp(picture, { failOn: 'error' })
      .rotate()
      .resize({ width: pictureBox.width, height: pictureBox.height, fit: 'cover' })
      .flatten({ background: panelColor })
      .png()
      .toBuffer(),
    fitHeadline(headline),
    readFile(files.overlay),
    sharp(files.logo, { density: 300 }).resize({ width: logoWidth }).png().toBuffer(),
  ])
  return sharp({ create: { width, height, channels: 3, background: panelColor } })
    .composite([
      { input: photo, left: pictureBox.left, top: 0 },
      { input: overlay, left: 0, top: 0 },
      { input: logo, left: margin, top: margin },
      { input: text.data, left: margin, top: headlineBox.bottom - text.info.height },
    ])
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toBuffer()
}

export const shareCardVersion = async (): Promise<string> => {
  const contents = await Promise.all(Object.values(files).map((path) => readFile(path)))
  const hash = createHash('sha256')
  for (const content of contents) hash.update(content)
  return hash.digest('hex')
}
