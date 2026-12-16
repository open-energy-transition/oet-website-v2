const origin = 'https://oet-web.vercel.app'

export const isLocalPath = (path) =>
  path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')

export const assetPath = (reference, base = '/') => {
  const url = new URL(reference, origin + base)
  if (url.origin !== origin || url.username || url.password || !isLocalPath(url.pathname))
    throw new Error('Expected an asset on the experiment origin')
  return url.pathname + url.search
}

export const fetchPath = (path) => {
  if (!isLocalPath(path)) throw new Error('Expected a local path')
  return fetch(`${origin}/${path.slice(1)}`, { redirect: 'error' })
}
