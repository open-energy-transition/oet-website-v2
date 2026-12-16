interface Deployment {
  dev: boolean
  page: URL
  site: URL | undefined
  environment: { VERCEL_ENV?: string; VERCEL_URL?: string }
}

export const shareOrigin = ({ dev, page, site, environment }: Deployment): string => {
  if (dev) return page.origin
  if (environment.VERCEL_ENV === 'preview') {
    if (!environment.VERCEL_URL) throw new Error('VERCEL_URL is not set on a preview deployment')
    return new URL(`https://${environment.VERCEL_URL}`).origin
  }
  if (site === undefined) throw new Error('site is not configured')
  return site.origin
}
