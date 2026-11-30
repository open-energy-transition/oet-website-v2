const fileNames = new Map([
  ['image/jpeg', /^[^#%?]+[.]jpe?g$/],
  ['image/png', /^[^#%?]+[.]png$/],
])
const mimeTypes = [...fileNames.keys()]
const minWidth = 1200
const ratio = 1200 / 630
const ratioTolerance = 0.01
const maxBytes = 5_000_000

interface ShareFile {
  filename?: string | null
  mimeType?: string | null
  filesize?: number | null
}

interface ShareMedia extends ShareFile {
  width?: number | null
  height?: number | null
  alt?: string | null
}

export const shareImageFilter = {
  mimeType: { in: mimeTypes },
  width: { greater_than_equal: minWidth },
}

export const turnedProblem =
  'This photo is stored turned. Export it upright from an image editor and upload that file.'

const fileNameProblem = (mimeType: string | null | undefined) =>
  `Rename the file so that it ends in ${mimeType === 'image/png' ? '.png' : '.jpg'} without # or %, and upload it again.`

export const unreadableProblem =
  'This file cannot be read. Export it as a new JPEG or PNG and upload that file.'

export const unavailableProblem =
  'This file cannot be loaded right now. Try again in a minute, or upload it again.'

export const shareFileProblem = ({ filename, mimeType, filesize }: ShareFile): string | null => {
  const names = typeof mimeType === 'string' ? fileNames.get(mimeType) : undefined
  if (names === undefined) return 'A share image must be a JPEG or PNG file.'
  if (typeof filename !== 'string' || !names.test(filename)) return fileNameProblem(mimeType)
  if (typeof filesize !== 'number')
    return 'The file size of this share image is unknown. Upload the file again.'
  if (filesize > maxBytes)
    return `A share image can be 5 MB at most. This one is ${(filesize / 1_000_000).toFixed(1)} MB.`
  return null
}

export const shareImageProblem = (media: ShareMedia): string | null => {
  const fileProblem = shareFileProblem(media)
  if (fileProblem !== null) return fileProblem
  const { width, height, alt } = media
  if (typeof width !== 'number' || typeof height !== 'number')
    return 'The size of this share image is unknown. Upload the file again.'
  if (width < minWidth || Math.abs(width / height / ratio - 1) > ratioTolerance)
    return `A share image must be 1200 × 630 pixels, or larger in the same shape. This one is ${width} × ${height}.`
  if (typeof alt !== 'string' || alt.trim() === '')
    return 'A share image needs an alternative text. Edit the image, fill in Alt, and save it.'
  return null
}
