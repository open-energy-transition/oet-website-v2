import type { LocalImageService } from 'astro'
import { baseService } from 'astro/assets'
import sharpService from 'astro/assets/services/sharp'
import { renderShareCard } from './shareCard'

const { propertiesToHash } = baseService
if (propertiesToHash === undefined) throw new Error('Astro image service has no hash properties')

type ParsedURL = ReturnType<LocalImageService['parseURL']>

const withHeadline = async (
  parsed: ParsedURL,
  cardHeadline: string,
): Promise<NonNullable<Awaited<ParsedURL>>> => {
  const transform = await parsed
  if (transform === undefined) throw new Error('Share card: the image URL has no picture')
  return { ...transform, cardHeadline }
}

const service: LocalImageService = {
  ...sharpService,
  propertiesToHash: [...propertiesToHash, 'cardHeadline', 'cardVersion'],
  getURL: async (options, config, logger) => {
    const url = await sharpService.getURL(options, config, logger)
    if (!import.meta.env.DEV || options.cardHeadline === undefined) return url
    return `${url}&cardHeadline=${encodeURIComponent(options.cardHeadline)}`
  },
  parseURL: (url, config, logger) => {
    const parsed = sharpService.parseURL(url, config, logger)
    const cardHeadline = url.searchParams.get('cardHeadline')
    if (!import.meta.env.DEV || cardHeadline === null) return parsed
    return withHeadline(parsed, cardHeadline)
  },
  transform: async (picture, options, config, logger) =>
    typeof options.cardHeadline === 'string'
      ? { data: await renderShareCard(picture, options.cardHeadline), format: 'jpg' }
      : sharpService.transform(picture, options, config, logger),
}

export default service
