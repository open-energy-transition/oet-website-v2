import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

export const shareCardSize = { width: 1200, height: 630 }

const fits = ['cover', 'contain'] as const

export type ShareCardFit = (typeof fits)[number]

export const isShareCardFit = (value: unknown): value is ShareCardFit =>
  fits.some((fit) => fit === value)

interface Card {
  headline: string
  label: string | null
  fit: ShareCardFit
}

const files = {
  template: resolve('src/lib/shareCard.ts'),
  font: resolve('src/assets/share/PlusJakartaSans-Medium.ttf'),
  background: resolve('src/assets/share/background.svg'),
  overlay: resolve('src/assets/share/overlay.svg'),
  logo: resolve('src/assets/brand/oet-logo-white.svg'),
}

const margin = 64
const logoWidth = 300
const pictureBox = { left: 560, width: 640, height: 630 }
const posterBox = { left: 660, top: 40, width: 500, height: 490 }
const headlineBox = { width: 572, height: 384, bottom: 572 }
const labelBox = { height: 48, padding: 18, gap: 24 }
const labelSize = 26
const fontSizes = [64, 58, 52, 48, 44, 40, 36, 32]
const lineHeight = 0.9
const letterSpacing = -0.01
const textColor = '#ffffff'
const labelColor = '#e31937'
const panelColor = '#52091d'

const markupEntities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

const escapeMarkup = (text: string) => text.replace(/[&<>]/g, (char) => markupEntities[char])

const drawText = (text: string, size: number) => {
  const tracking = Math.round(size * letterSpacing * 1024)
  return sharp({
    text: {
      text: `<span foreground="${textColor}" line_height="${lineHeight}" letter_spacing="${tracking}">${escapeMarkup(text)}</span>`,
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

const fitHeadline = async (headline: string, height: number) => {
  for (const size of fontSizes) {
    const drawn = await drawText(headline, size)
    if (drawn.info.width <= headlineBox.width && drawn.info.height <= height) return drawn
  }
  throw new Error(`Share card: the headline is too long: ${headline}`)
}

const drawLabel = async (label: string) => {
  const { data, info } = await drawText(label, labelSize)
  const width = info.width + 2 * labelBox.padding
  if (width > headlineBox.width || info.height > labelBox.height)
    throw new Error(`Share card: the label is too long: ${label}`)
  return sharp({ create: { width, height: labelBox.height, channels: 3, background: labelColor } })
    .composite([{ input: data, gravity: 'centre' }])
    .png()
    .toBuffer()
}

const drawCover = async (picture: Uint8Array) => {
  const { left, width, height } = pictureBox
  const input = await sharp(picture, { failOn: 'error' })
    .rotate()
    .resize({ width, height, fit: 'cover' })
    .flatten({ background: panelColor })
    .png()
    .toBuffer()
  return { input, left, top: 0 }
}

const drawPoster = async (picture: Uint8Array) => {
  const { left, top, width, height } = posterBox
  const { data, info } = await sharp(picture, { failOn: 'error' })
    .rotate()
    .resize({ width, height, fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true })
  return {
    input: data,
    left: left + Math.round((width - info.width) / 2),
    top: top + Math.round((height - info.height) / 2),
  }
}

const drawArtwork = async (picture: Uint8Array, fit: ShareCardFit) => {
  const overlay = { input: await readFile(files.overlay), left: 0, top: 0 }
  if (fit === 'cover') return [await drawCover(picture), overlay]
  const background = await readFile(files.background)
  return [await drawCover(background), overlay, await drawPoster(picture)]
}

export const renderShareCard = async (
  picture: Uint8Array,
  { headline, label, fit }: Card,
): Promise<Buffer> => {
  const { width, height } = shareCardSize
  const labelSpace = label === null ? 0 : labelBox.height + labelBox.gap
  const [artwork, text, logo, tag] = await Promise.all([
    drawArtwork(picture, fit),
    fitHeadline(headline, headlineBox.height - labelSpace),
    sharp(files.logo, { density: 300 }).resize({ width: logoWidth }).png().toBuffer(),
    label === null ? null : drawLabel(label),
  ])
  const headlineTop = headlineBox.bottom - text.info.height
  return sharp({ create: { width, height, channels: 3, background: panelColor } })
    .composite([
      ...artwork,
      { input: logo, left: margin, top: margin },
      ...(tag === null ? [] : [{ input: tag, left: margin, top: headlineTop - labelSpace }]),
      { input: text.data, left: margin, top: headlineTop },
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
