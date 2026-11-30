import type { UploadField, UploadFieldSingleValidation } from 'payload'

const mimeTypes = ['image/jpeg', 'image/png']
const minWidth = 1200
const ratio = 1200 / 630
const ratioTolerance = 0.01
const maxBytes = 5_000_000

interface ShareMedia {
  mimeType?: string | null
  width?: number | null
  height?: number | null
  filesize?: number | null
  alt?: string | null
}

export const shareImageProblem = ({
  mimeType,
  width,
  height,
  filesize,
  alt,
}: ShareMedia): string | null => {
  if (typeof mimeType !== 'string' || !mimeTypes.includes(mimeType))
    return 'A share image must be a JPEG or PNG file.'
  if (typeof width !== 'number' || typeof height !== 'number')
    return 'The size of this share image is unknown. Upload the file again.'
  if (width < minWidth || Math.abs(width / height / ratio - 1) > ratioTolerance)
    return `A share image must be 1200 × 630 pixels, or larger in the same shape. This one is ${width} × ${height}.`
  if (typeof filesize !== 'number')
    return 'The file size of this share image is unknown. Upload the file again.'
  if (filesize > maxBytes)
    return `A share image can be 5 MB at most. This one is ${(filesize / 1_000_000).toFixed(1)} MB.`
  if (typeof alt !== 'string' || alt.trim() === '')
    return 'A share image needs an alternative text. Edit the image, fill in Alt, and save it.'
  return null
}

const validateShareImage: UploadFieldSingleValidation = async (value, { req }) => {
  if (value === null || value === undefined) return true
  if (typeof value !== 'number') return 'Choose an image from the media library.'
  const media = await req.payload.findByID({
    collection: 'media',
    id: value,
    depth: 0,
    disableErrors: true,
    req,
  })
  if (media === null) return 'This image is no longer in the media library.'
  const problem = shareImageProblem(media)
  return problem === null ? true : problem
}

const description =
  'Optional. Replaces the automatic share card on social media and in chat apps. The picture is used exactly as uploaded, without headline or crop, and the page itself does not change. JPEG or PNG of 1200 × 630 pixels, or larger in the same shape, at most 5 MB (under 600 kB is best for chat apps), with an alternative text. Leave empty for the automatic card.'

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
  filterOptions: {
    mimeType: { in: mimeTypes },
    width: { greater_than_equal: minWidth },
  },
  validate: validateShareImage,
  admin: { description: `${options.page} ${description}` },
})
