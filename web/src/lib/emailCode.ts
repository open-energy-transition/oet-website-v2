export const encodeEmail = (target: string): string => {
  const bytes = new TextEncoder().encode([...target].reverse().join(''))
  return btoa(String.fromCharCode(...bytes))
}

export const decodeEmail = (code: string): string => {
  const bytes = Uint8Array.from(atob(code), (character) => character.charCodeAt(0))
  return [...new TextDecoder().decode(bytes)].reverse().join('')
}
