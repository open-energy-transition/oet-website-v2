import type { ImageMetadata } from 'astro'
import type { SvgComponent } from 'astro/types'
import type { FrameTone } from '../components/cards/types'
import type { Locale } from '../i18n/config'
import { t } from '../i18n/ui'
import {
  draftList,
  draftRequired,
  draftResolved,
  draftText,
  findAll,
  findGlobal,
  notFilledIn,
  required,
  resolved,
  type Doc,
} from '../lib/cms'
import { facet, type PageSize } from '../lib/listing'
import { altOf, icon, image, shareImage } from '../lib/media'
import type { ShareImage } from '../lib/shareImage'
import { pageMeta } from './meta'
import {
  articleHtml,
  ctaContent,
  linkGroups,
  longDate,
  person,
  personName,
  serviceCta,
  tagLabel,
  type CtaContent,
  type LinkGroup,
  type Person,
  type ServiceCta,
} from './outputs'
import { routes } from './routes'

export interface Stat {
  value: string
  label: string
  icon: SvgComponent
}

export type BodyBlock =
  | { kind: 'richText'; html: string }
  | { kind: 'stats'; title: string; stats: Stat[] }
  | { kind: 'image'; image: ImageMetadata; alt: string }

export interface PublicationDetail {
  highlight: string
  authorNames: string[]
  date: string
  region: string
  tags: string[]
  hero: ImageMetadata
  heroAlt: string
  body: BodyBlock[]
  linkGroups: LinkGroup[]
  authors: Person[]
  citation: string
  pdf: string | null
  related: string[]
  cta: CtaContent
  serviceCta: ServiceCta | null
}

export type PublicationTypeId = 'academic' | 'blogs' | 'policy-briefs' | 'reports'

export interface Publication {
  slug: string
  type: PublicationTypeId
  title: string
  excerpt: string
  date: string
  category: string
  thumbnail: ImageMetadata
  alt: string
  frame: FrameTone
  facets: Record<'region' | 'service' | 'product' | 'tag', string>
  isoDate: string
  shareImage: ShareImage | null
  detail: PublicationDetail
}

export interface OutputItem {
  type: PublicationTypeId | null
  title: string
  excerpt: string
  date: string
  isoDate: string
  source: string | null
  href: string
  newTab: boolean
}

interface PublicationTypeTab {
  type: PublicationTypeId
  label: string
  href: string
  shareImage: ShareImage | null
}

type PublicationDoc = Doc<'publications'>

const listingId = 'publications'

const optionalLink = (value: string | null | undefined, what: string): string | null => {
  if (value === undefined) throw new Error(`${what} is missing from the CMS answer`)
  return value === null || value === '' ? null : value
}

const bodyBlock = (block: PublicationDoc['body'][number], what: string): BodyBlock => {
  if (block.blockType === 'richText')
    return { kind: 'richText', html: articleHtml(block.contentHtml, `${what} rich text`) }
  if (block.blockType === 'stats')
    return {
      kind: 'stats',
      title: block.title,
      stats: block.items.map((item) => ({
        value: item.value,
        label: item.label,
        icon: icon(item.icon),
      })),
    }
  return {
    kind: 'image',
    image: image(block.image, `${what} body image`),
    alt: altOf(block.image, `${what} body image`),
  }
}

const publication = (
  locale: Locale,
  doc: PublicationDoc,
  slugs: Map<number, string>,
): Publication => {
  const what = `publication ${doc.slug}`
  const date = draftRequired(
    doc.date,
    `${what} date`,
    (value) => longDate(locale, value),
    notFilledIn,
  )
  return {
    slug: doc.slug,
    type: doc.type,
    title: draftText(doc.title, `${what} title`),
    excerpt: draftText(doc.excerpt, `${what} excerpt`),
    date: doc.preprint ? t(locale, 'publication.preprint') : date,
    category: draftResolved(
      doc.category,
      `${what} category`,
      (category) => category.name,
      notFilledIn,
    ),
    thumbnail: image(doc.thumbnail, `${what} thumbnail`),
    alt: altOf(doc.thumbnail, `${what} thumbnail`),
    frame: doc.frame,
    facets: {
      region: draftResolved(doc.region, `${what} region`, (region) => region.slug, ''),
      service: facet(
        required(doc.services, `${what} services`).map(
          (service) => resolved(service, `${what} service`).slug,
        ),
      ),
      product: facet(
        required(doc.tools, `${what} tools`).map((tool) =>
          String(resolved(tool, `${what} tool`).id),
        ),
      ),
      tag: facet(
        required(doc.tags, `${what} tags`).map((tag) => resolved(tag, `${what} tag`).slug),
      ),
    },
    isoDate: draftRequired(doc.date, `${what} date`, (value) => value, ''),
    shareImage: shareImage(doc.shareImage, what),
    detail: {
      highlight: draftText(doc.highlight, `${what} highlight`),
      authorNames: draftList(doc.authors, `${what} authors`).map((author) =>
        personName(author, `${what} author`),
      ),
      date,
      region: draftResolved(doc.region, `${what} region`, (region) => region.name, notFilledIn),
      tags: required(doc.tags, `${what} tags`).map((tag) => tagLabel(tag, `${what} tag`)),
      hero: image(doc.hero, `${what} hero`),
      heroAlt: altOf(doc.hero, `${what} hero`),
      body: draftList(doc.body, `${what} body`).map((block) => bodyBlock(block, what)),
      linkGroups: linkGroups(doc.linkGroups, `${what} link groups`),
      authors: draftList(doc.authors, `${what} authors`).map((author) =>
        person(locale, author, null, `${what} author`),
      ),
      citation: draftText(doc.citation, `${what} citation`),
      pdf: optionalLink(doc.pdfHref, `${what} PDF link`),
      related: required(doc.related, `${what} related publications`).flatMap((related) => {
        const slug = slugs.get(typeof related === 'number' ? related : related.id)
        return slug === undefined ? [] : [slug]
      }),
      cta: ctaContent(doc.cta, `${what} call to action`),
      serviceCta: draftRequired(
        doc.ctaService,
        `${what} service`,
        (service) => serviceCta(service, `${what} service`),
        null,
      ),
    },
  }
}

const loadDocs = (locale: Locale) =>
  findAll('publications', locale, { depth: 2, sort: 'createdAt' })

const fromDocs = (locale: Locale, docs: PublicationDoc[]): Publication[] => {
  const slugs = new Map(docs.map((doc) => [doc.id, doc.slug]))
  return docs.map((doc) => publication(locale, doc, slugs))
}

export const loadPublications = async (locale: Locale): Promise<Publication[]> =>
  fromDocs(locale, await loadDocs(locale))

export const publicationBySlug = (publications: Publication[], slug: string): Publication => {
  const found = publications.find((item) => item.slug === slug)
  if (!found) throw new Error(`Unknown publication: ${slug}`)
  return found
}

const publicationOutput = (item: Publication): OutputItem => ({
  type: item.type,
  title: item.title,
  excerpt: item.excerpt,
  date: item.date,
  isoDate: item.isoDate,
  source: null,
  href: routes.publication(item.slug),
  newTab: false,
})

const externalOutput = (locale: Locale, doc: Doc<'external-outputs'>): OutputItem => ({
  type: null,
  title: doc.title,
  excerpt: doc.excerpt,
  date: longDate(locale, doc.date),
  isoDate: doc.date,
  source: doc.source,
  href: doc.url,
  newTab: true,
})

export const loadPublicationsPage = async (locale: Locale) => {
  const [docs, externals, page] = await Promise.all([
    loadDocs(locale),
    findAll('external-outputs', locale, { depth: 0, sort: '-date' }),
    findGlobal('publications-page', locale, 1),
  ])
  const items = fromDocs(locale, docs)
  const { chips } = page.hero
  const { tabs } = page.listing
  const anchor = `#${listingId}`
  return {
    meta: pageMeta(page.meta, 'publications page'),
    hero: {
      title: page.hero.title,
      links: [chips.academic, chips.blogs, chips.policyBriefs, chips.reports].map((label) => ({
        label,
        href: anchor,
      })),
      image: {
        desktop: image(page.hero.image, 'publications hero image'),
        mobile: image(page.hero.imageMobile, 'publications mobile hero image'),
      },
    },
    listing: {
      id: listingId,
      title: page.listing.title,
      typeTabs: [
        {
          type: 'academic',
          label: tabs.academic,
          href: routes.academicPublications,
          shareImage: shareImage(page.shareImageAcademic, 'academic publications page'),
        },
        {
          type: 'blogs',
          label: tabs.blogs,
          href: routes.blogs,
          shareImage: shareImage(page.shareImageBlogs, 'blogs page'),
        },
        {
          type: 'policy-briefs',
          label: tabs.policyBriefs,
          href: routes.policyBriefs,
          shareImage: shareImage(page.shareImagePolicyBriefs, 'policy briefs page'),
        },
        {
          type: 'reports',
          label: tabs.reports,
          href: routes.reports,
          shareImage: shareImage(page.shareImageReports, 'reports page'),
        },
      ] satisfies PublicationTypeTab[],
      pageSize: { desktop: 9, mobile: 5 } satisfies PageSize,
      items,
    },
    outputs: {
      title: page.outputs.title,
      description: page.outputs.description,
      pageSize: { desktop: 9, mobile: 5 } satisfies PageSize,
      items: [
        ...docs
          .filter((doc) => doc.showInOutputs)
          .map((doc) => publicationOutput(publicationBySlug(items, doc.slug))),
        ...externals.map((doc) => externalOutput(locale, doc)),
      ] satisfies OutputItem[],
    },
  }
}
