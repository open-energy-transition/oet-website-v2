const orientationTag = 0x0112
const exifSignature = 'Exif\0\0'
const pngSignature = '89504e470d0a1a0a'

const tiffOrientations = (tiff: Buffer): number[] => {
  const order = tiff.toString('latin1', 0, 2)
  if (order !== 'II' && order !== 'MM') throw new Error('The EXIF data has no byte order')
  const u16 = (at: number) => (order === 'II' ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at))
  const directory = order === 'II' ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4)
  return Array.from({ length: u16(directory) }, (_, index) => directory + 2 + index * 12)
    .filter((entry) => u16(entry) === orientationTag)
    .map((entry) => u16(entry + 8))
}

const jpegOrientations = (file: Buffer): number[] => {
  const orientations: number[] = []
  let at = 2
  while (true) {
    if (file.readUInt8(at) !== 0xff) throw new Error('The JPEG data is damaged')
    const marker = file.readUInt8(at + 1)
    if (marker === 0xda) return orientations
    if (marker === 0xff) {
      at += 1
      continue
    }
    const start = at + 4
    const end = at + 2 + file.readUInt16BE(at + 2)
    if (marker === 0xe1 && file.toString('latin1', start, start + 6) === exifSignature)
      orientations.push(...tiffOrientations(file.subarray(start + 6, end)))
    at = end
  }
}

const pngOrientations = (file: Buffer): number[] => {
  const orientations: number[] = []
  let at = 8
  while (true) {
    const start = at + 8
    const end = start + file.readUInt32BE(at)
    const type = file.toString('latin1', at + 4, start)
    if (type === 'IEND') return orientations
    if (type === 'eXIf') orientations.push(...tiffOrientations(file.subarray(start, end)))
    at = end + 4
  }
}

const orientationsOf = (file: Buffer): number[] => {
  if (file.toString('hex', 0, 2) === 'ffd8') return jpegOrientations(file)
  if (file.toString('hex', 0, 8) === pngSignature) return pngOrientations(file)
  throw new Error('The file is not a JPEG or PNG')
}

export const isTurnedByExif = (file: Buffer): boolean =>
  orientationsOf(file).some((orientation) => orientation > 1)
