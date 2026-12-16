import { encodeEmail } from './emailCode.ts'

const tokens =
  /<!--[\s\S]*?-->|<(script|style|title)\b[\s\S]*?<\/\1>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g
const mailto = /\shref="mailto:([^"]+)"/
const encoded = /\shref="email:([A-Za-z0-9+/=]+)"/
const address = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g

const unescaped = (value: string): string => value.replace(/&(?:amp|#38);/g, '&')

const protectTag = (tag: string): string =>
  tag
    .replace(encoded, ' href="#email" data-email="$1"')
    .replace(
      mailto,
      (_match, target: string) => ` href="#email" data-email="${encodeEmail(unescaped(target))}"`,
    )

const protectText = (text: string): string =>
  text.replace(
    address,
    (email) => `<span data-email="${encodeEmail(email)}">${email.replace('@', ' [at] ')}</span>`,
  )

export const protectEmails = (html: string): string =>
  html.replace(tokens, (token: string, raw: string | undefined) => {
    if (raw !== undefined || token.startsWith('<!--')) return token
    return token.startsWith('<') ? protectTag(token) : protectText(token)
  })
