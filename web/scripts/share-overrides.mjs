const globals = {
  'home-page': '/',
  'services-page': '/services',
  'tools-page': '/tools-and-data',
  'success-stories-page': '/outputs/success-stories',
  'publications-page': '/outputs/publications',
  'about-page': '/organization/about',
  'career-page': '/organization/career',
  'departments-page': '/organization/departments',
  'news-events-page': '/organization/news-and-events',
  'partners-page': '/organization/partners-and-funders',
  'team-page': '/organization/team',
  'theory-of-change-page': '/organization/theory-of-change',
}

const publicationTypes = {
  shareImageAcademic: '/outputs/academic-publications',
  shareImageBlogs: '/outputs/blogs',
  shareImagePolicyBriefs: '/outputs/policy-briefs',
  shareImageReports: '/outputs/reports',
}

const collections = {
  projects: [(slug) => `/outputs/success-stories/${slug}`, (doc) => doc.shareImage],
  publications: [(slug) => `/outputs/publications/${slug}`, (doc) => doc.shareImage],
  events: [(slug) => `/organization/news-and-events/${slug}`, (doc) => doc.shareImage],
  departments: [(slug) => `/organization/departments/${slug}`, (doc) => doc.detail.shareImage],
  'tool-categories': [(slug) => `/tools-and-data/${slug}`, (doc) => doc.shareImage],
  services: [(slug) => `/services/${slug}`, (doc) => doc.meta.shareImage],
  pages: [(slug) => `/${slug}`, (doc) => doc.meta.shareImage],
}

const read = async (path, cms) => {
  const response = await fetch(new URL(path, cms))
  if (!response.ok) throw new Error(`CMS answered ${response.status} for ${path}`)
  return response.json()
}

export const loadOverrides = async (cms) => {
  const fromGlobals = Object.entries(globals).map(async ([slug, route]) => {
    const doc = await read(`/api/globals/${slug}?depth=1`, cms)
    const types = slug === 'publications-page' ? Object.entries(publicationTypes) : []
    return [[route, doc.meta.shareImage], ...types.map(([field, path]) => [path, doc[field]])]
  })
  const fromCollections = Object.entries(collections).map(
    async ([collection, [route, shareImage]]) => {
      const { docs } = await read(`/api/${collection}?depth=1&limit=0`, cms)
      return docs.map((doc) => [route(doc.slug), shareImage(doc)])
    },
  )
  const found = (await Promise.all([...fromGlobals, ...fromCollections])).flat()
  const missing = found.find(([, media]) => media === undefined)
  if (missing !== undefined) throw new Error(`The CMS has no share image field for ${missing[0]}`)
  return new Map(
    found
      .filter(([, media]) => media !== null)
      .map(([route, { url, ...media }]) => [route, { ...media, url: new URL(url, cms).href }]),
  )
}

export const repeatedCards = (cards) => {
  const automatic = cards.filter(({ override }) => !override)
  const sameAs = ({ image, hash }) =>
    automatic
      .filter((other) => other.image === image || other.hash === hash)
      .map(({ route }) => route)
  return new Map(
    automatic.map((card) => [card.route, sameAs(card)]).filter(([, routes]) => routes.length > 1),
  )
}
