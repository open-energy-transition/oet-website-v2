import type { ImageMetadata } from 'astro'
import { getImage } from 'astro:assets'
import background from '../assets/share/background.svg'
import { shareCardSize, shareCardVersion, type ShareCardFit } from './shareCard'
import { overrideImage, type ShareOverride } from './shareOverride'

export interface ShareCard {
  headline: string
  label: string | null
  picture: { image: ImageMetadata; fit: ShareCardFit } | null
  override: ShareOverride | null
}

const collapse = (text: string, what: string) => {
  const collapsed = text.replace(/\s+/g, ' ').trim()
  if (collapsed === '') throw new Error(`Share card: the ${what} is empty`)
  return collapsed
}

export const shareImage = async (
  { headline, label, picture, override }: ShareCard,
  origin: string,
) => {
  if (override !== null) return overrideImage(override, origin)
  const cardHeadline = collapse(headline, 'headline')
  const cardLabel = label === null ? undefined : collapse(label, 'label')
  const { src } = await getImage({
    src: picture === null ? background : picture.image,
    ...shareCardSize,
    fit: picture === null ? 'cover' : picture.fit,
    format: 'jpg',
    cardHeadline,
    cardLabel,
    cardVersion: await shareCardVersion(),
  })
  const alt = cardLabel === undefined ? cardHeadline : `${cardLabel}: ${cardHeadline}`
  return { url: new URL(src, origin).href, type: 'image/jpeg', alt, ...shareCardSize }
}
