import type { FieldHook } from 'payload'

const scheme = 'mailto:'

const encode = (target: string): string =>
  Buffer.from([...target].reverse().join(''), 'utf8').toString('base64')

export const encodeEmail: FieldHook = ({ value, req }) => {
  if (req.user || req.payloadAPI === 'local') return value
  if (typeof value !== 'string' || !value.startsWith(scheme)) return value
  return `email:${encode(value.slice(scheme.length))}`
}
