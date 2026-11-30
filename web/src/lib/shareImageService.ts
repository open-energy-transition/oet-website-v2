import type { LocalImageService } from 'astro'
import { baseService } from 'astro/assets'
import sharpService from 'astro/assets/services/sharp'
import { isShareCardFit, renderShareCard } from './shareCard'

const { propertiesToHash } = baseService
if (propertiesToHash === undefined) throw new Error('Astro image service has no hash properties')

type ParsedURL = ReturnType<LocalImageService['parseURL']>

const withCardText = async (
  parsed: ParsedURL,
  cardHeadline: string,
  cardLabel: string | null,
): Promise<NonNullable<Awaited<ParsedURL>>> => {
  const transform = await parsed
  if (transform === undefined) throw new Error('Share card: the image URL has no picture')
  return cardLabel === null
    ? { ...transform, cardHeadline }
    : { ...transform, cardHeadline, cardLabel }
}

const service: LocalImageService = {
  ...sharpService,
  propertiesToHash: [...propertiesToHash, 'cardHeadline', 'cardLabel', 'cardVersion'],
  getURL: async (options, config, logger) => {
    const url = await sharpService.getURL(options, config, logger)
    if (!import.meta.env.DEV || options.cardHeadline === undefined) return url
    const headline = `${url}&cardHeadline=${encodeURIComponent(options.cardHeadline)}`
    return options.cardLabel === undefined
      ? headline
      : `${headline}&cardLabel=${encodeURIComponent(options.cardLabel)}`
  },
  parseURL: (url, config, logger) => {
    const parsed = sharpService.parseURL(url, config, logger)
    const cardHeadline = url.searchParams.get('cardHeadline')
    if (!import.meta.env.DEV || cardHeadline === null) return parsed
    return withCardText(parsed, cardHeadline, url.searchParams.get('cardLabel'))
  },
  transform: async (picture, options, config, logger) => {
    const { cardHeadline, cardLabel, fit } = options
    if (cardHeadline === undefined) return sharpService.transform(picture, options, config, logger)
    if (!isShareCardFit(fit)) throw new Error(`Share card: unknown fit ${fit}`)
    const card = {
      headline: cardHeadline,
      label: cardLabel === undefined ? null : cardLabel,
      fit,
    }
    return { data: await renderShareCard(picture, card), format: 'jpg' }
  },
}

export default service
