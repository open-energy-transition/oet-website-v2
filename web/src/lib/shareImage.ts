import type { ImageMetadata } from 'astro'
import { getImage } from 'astro:assets'
import background from '../assets/share/background.svg'
import { shareCardSize, shareCardVersion } from './shareCard'

export interface ShareCard {
  headline: string
  image: ImageMetadata | null
}

export const shareImage = async ({ headline, image }: ShareCard, site: URL | undefined) => {
  if (site === undefined) throw new Error('site is not configured')
  const alt = headline.replace(/\s+/g, ' ').trim()
  if (alt === '') throw new Error('Share card: the headline is empty')
  const { src } = await getImage({
    src: image === null ? background : image,
    ...shareCardSize,
    fit: 'cover',
    format: 'jpg',
    cardHeadline: alt,
    cardVersion: await shareCardVersion(),
  })
  return { url: new URL(src, site).href, type: 'image/jpeg', alt, ...shareCardSize }
}
