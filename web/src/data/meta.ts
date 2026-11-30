import { shareOverride } from '../lib/media'
import type { ShareOverride } from '../lib/shareOverride'

export interface PageMeta {
  title: string
  description: string
  shareImage: ShareOverride | null
}

interface MetaDoc {
  title: string
  description: string
  shareImage?: Parameters<typeof shareOverride>[0]
}

export const pageMeta = (meta: MetaDoc, page: string): PageMeta => ({
  title: meta.title,
  description: meta.description,
  shareImage: shareOverride(meta.shareImage, page),
})
