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

export const loadShareImages = async (cms) => {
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

const textTags = ['description', 'og:title', 'og:description', 'og:url', 'twitter:card']

const imageTags = ({ image, type, width, height, alt }) => [
  ['og:image', image],
  ['og:image:alt', alt],
  ['og:image:height', String(height)],
  ['og:image:type', type],
  ['og:image:width', String(width)],
  ['twitter:image', image],
  ['twitter:image:alt', alt],
]

export const shareProblems = ({ found, publicUrl, wanted, served }) => {
  const { title, canonicals, imageLinks, tags, structured } = found
  const problems = []
  const expect = (what, actual, right) => {
    const [got, expected] = [JSON.stringify(actual), JSON.stringify(right)]
    if (got !== expected) problems.push(`${what}: got ${got}, expected ${expected}`)
  }
  const all = (name) => tags.filter(([key]) => key === name).map(([, content]) => content)
  for (const name of textTags) {
    const contents = all(name)
    if (contents.length !== 1 || contents[0].trim() === '')
      problems.push(`${name}: got ${JSON.stringify(contents)}, expected one text`)
  }
  expect('canonical', canonicals, [publicUrl])
  expect('og:url', all('og:url'), [publicUrl])
  expect('og:title', all('og:title'), [title])
  expect('og:description', all('og:description'), all('description'))
  expect('picture links', imageLinks, 0)
  if (structured.some((text) => /"(image|logo|thumbnailUrl)"/.test(text)))
    problems.push('the structured data has a picture')
  const images = tags
    .filter(([name]) => /^(og|twitter):image/.test(name))
    .sort(([a], [b]) => a.localeCompare(b))
  if (wanted === null) {
    expect('twitter:card', all('twitter:card'), ['summary'])
    expect('image tags', images, [])
    return problems
  }
  const [image] = all('og:image')
  expect('twitter:card', all('twitter:card'), ['summary_large_image'])
  expect('image tags', images, imageTags({ ...wanted, image }))
  for (const key of ['origin', 'type', 'format', 'width', 'height', 'hash'])
    expect(`served ${key}`, served === null ? null : served[key], wanted[key])
  return problems
}
