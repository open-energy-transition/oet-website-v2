import { shareImage } from '../lib/media'
import type { ShareImage } from '../lib/shareImage'

export interface PageMeta {
  title: string
  description: string
  shareImage: ShareImage | null
}

interface MetaDoc {
  title: string
  description: string
  shareImage?: Parameters<typeof shareImage>[0]
}

export const pageMeta = (meta: MetaDoc, page: string): PageMeta => ({
  title: meta.title,
  description: meta.description,
  shareImage: shareImage(meta.shareImage, page),
})
