import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { PayloadRequest } from 'payload'

import type { Media } from './payload-types'

const timeout = 15_000

export const readMediaFile = async (media: Media, req: PayloadRequest): Promise<Buffer> => {
  const { upload } = req.payload.collections.media.config
  const { filename, url } = media
  if (typeof filename !== 'string' || typeof url !== 'string')
    throw new Error(`Media ${media.id} has no file`)
  if (!upload.disableLocalStorage) {
    if (typeof upload.staticDir !== 'string') throw new Error('The media folder is not set')
    return readFile(path.join(upload.staticDir, filename))
  }
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(timeout) })
  if (!response.ok) throw new Error(`The media storage answered ${response.status} for ${url}`)
  return Buffer.from(await response.arrayBuffer())
}
