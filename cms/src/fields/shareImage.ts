import type { PayloadRequest, UploadField, UploadFieldSingleValidation } from 'payload'

import { readMediaFile } from '../mediaFile'
import type { Media } from '../payload-types'
import { isTurnedByExif } from './exifOrientation'
import {
  shareFileProblem,
  shareImageFilter,
  shareImageProblem,
  turnedProblem,
  unavailableProblem,
  unreadableProblem,
} from './shareImageRules'

const turnedFileProblem = async (media: Media, req: PayloadRequest): Promise<string | null> => {
  const file = await readMediaFile(media, req).catch((error: unknown) => {
    req.payload.logger.error(error)
    return null
  })
  if (file === null) return unavailableProblem
  try {
    return isTurnedByExif(file) ? turnedProblem : null
  } catch (error) {
    req.payload.logger.error(error)
    return unreadableProblem
  }
}

const mediaProblem = async (media: Media, req: PayloadRequest): Promise<string | null> => {
  const fileProblem = shareFileProblem(media)
  if (fileProblem !== null) return fileProblem
  const turned = await turnedFileProblem(media, req)
  return turned === null ? shareImageProblem(media) : turned
}

export const shareImageValueProblem = async (
  value: unknown,
  req: PayloadRequest,
): Promise<string | null> => {
  if (value === null || value === undefined) return null
  if (typeof value !== 'number') return 'Choose an image from the media library.'
  const media = await req.payload.findByID({
    collection: 'media',
    id: value,
    depth: 0,
    disableErrors: true,
    req,
  })
  if (media === null) return 'This image is no longer in the media library.'
  return mediaProblem(media, req)
}

const validateShareImage: UploadFieldSingleValidation = async (value, { req }) => {
  const problem = await shareImageValueProblem(value, req)
  return problem === null ? true : problem
}

const description =
  'Optional. The picture that social media and chat apps show for the link of this page, exactly as uploaded. The page itself does not change. Leave empty to send only the title and description: the picture of another page, such as the home page, is never used instead. JPEG or PNG of 1200 × 630 pixels, or larger in the same shape, at most 5 MB (under 600 kB is best for chat apps), with an alternative text.'

export const shareImage = (options: {
  name: string
  label: string
  page: string
}): UploadField => ({
  name: options.name,
  type: 'upload',
  relationTo: 'media',
  label: options.label,
  custom: { shareImage: true },
  filterOptions: shareImageFilter,
  validate: validateShareImage,
  admin: { description: `${options.page} ${description}` },
})
