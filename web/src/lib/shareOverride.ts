import type { ImageMetadata } from 'astro'

export interface ShareOverride {
  image: ImageMetadata
  alt: string
  what: string
}

const types: Partial<Record<ImageMetadata['format'], string>> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
}

const minWidth = 1200
const ratio = 1200 / 630
const ratioTolerance = 0.01

export const overrideImage = ({ image, alt, what }: ShareOverride, origin: string) => {
  const { src, width, height, format } = image
  const type = types[format]
  if (type === undefined) throw new Error(`${what}: ${format} is not JPEG or PNG`)
  if (width < minWidth || Math.abs(width / height / ratio - 1) > ratioTolerance)
    throw new Error(`${what}: ${width} x ${height} is not 1200 x 630 or larger in the same shape`)
  if (alt.trim() === '') throw new Error(`${what}: the alternative text is empty`)
  return { url: new URL(src, origin).href, type, alt: alt.trim(), width, height }
}
