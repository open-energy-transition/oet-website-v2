export const encodeEmail = (target: string): string => btoa([...target].reverse().join(''))

export const decodeEmail = (code: string): string => [...atob(code)].reverse().join('')
