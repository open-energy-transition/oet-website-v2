import type { ImageMetadata } from 'astro'
import type { SvgComponent } from 'astro/types'
import type { Locale } from '../i18n/config'
import type { SortValue } from '../i18n/groups'
import { t } from '../i18n/ui'
import { findAll, findGlobal, required, resolved, richHtml, texts, type Doc } from '../lib/cms'
import { facet, type PageSize } from '../lib/listing'
import { altOf, icon, image } from '../lib/media'
import { pageMeta } from './meta'
import { routes } from './routes'
import type { PersonSocialKind } from './socials'

export interface PortraitBox {
  x: number
  y: number
  width: number
  height: number
}

export interface Portrait {
  image: ImageMetadata
  kind: 'cut-out' | 'photo'
  desktop: PortraitBox
  mobile: PortraitBox
  rotate: number
}

export interface TeamProfile {
  label: string
  education: { degree: string; kind: 'doctorate' | 'degree' }[]
  biographyHtml: string | null
}

export interface TeamMember {
  name: string
  role: string
  portrait: Portrait
  glow: 'center' | 'right'
  links: { kind: PersonSocialKind; href: string }[]
  profile: TeamProfile
  tags: string[]
}

export interface TeamCountry {
  code: string
  name: string
  count: string
  lon: number
  lat: number
  photo: ImageMetadata
  photoAlt: string
}

export interface TeamStat {
  icon: SvgComponent
  tone: 'brand' | 'light'
  value: string
  label: string
}

const listingId = 'team'
const seniorLeadershipGroup = 'senior-leadership'
const sortValues: SortValue[] = ['a-z', 'z-a']

type Filled<Value> = Exclude<Value, null | undefined>

const standard = {
  desktop: { x: 16, y: 0, width: 248, height: 248 },
  mobile: { x: 21, y: 0, width: 290, height: 290 },
  kind: 'photo',
  rotation: 0,
  glow: 'center',
} as const

const filled = <Value>(value: Value): value is Filled<Value> =>
  value !== null && value !== undefined && value !== ''

const chosen = <Value>(value: Value, standardValue: Filled<Value>): Filled<Value> =>
  filled(value) ? value : standardValue

const box = (
  doc: Doc<'team-members'>['portraitDesktop'],
  standardBox: PortraitBox,
  what: string,
): PortraitBox => {
  if (doc === undefined || !Object.values(doc).some(filled)) return standardBox
  return {
    x: required(doc.x, `${what} left`),
    y: required(doc.y, `${what} top`),
    width: required(doc.width, `${what} width`),
    height: required(doc.height, `${what} height`),
  }
}

const orderOf = (doc: Doc<'team-members'>) => required(doc.order, `order of ${doc.name}`)

const toMember = (
  doc: Doc<'team-members'>,
  seniorLeadershipLabel: string,
  locale: Locale,
): TeamMember => {
  const departments = required(doc.departments, `departments of ${doc.name}`).map(
    (department) => resolved(department, `department of ${doc.name}`).teamLabel,
  )
  return {
    name: doc.name,
    role: doc.role,
    portrait: {
      image: image(doc.portrait, `portrait of ${doc.name}`),
      kind: chosen(doc.portraitKind, standard.kind),
      desktop: box(doc.portraitDesktop, standard.desktop, `desktop box of ${doc.name}`),
      mobile: box(doc.portraitMobile, standard.mobile, `mobile box of ${doc.name}`),
      rotate: chosen(doc.portraitRotation, standard.rotation),
    },
    glow: chosen(doc.glow, standard.glow),
    links: required(doc.socialLinks, `social links of ${doc.name}`).map(({ kind, href }) => ({
      kind,
      href,
    })),
    profile: {
      label: filled(doc.profileLabel) ? doc.profileLabel : t(locale, 'team.profile.read'),
      education: required(doc.education, `education of ${doc.name}`).map(({ degree, kind }) => ({
        degree,
        kind,
      })),
      biographyHtml:
        doc.biography === undefined || doc.biography === null
          ? null
          : richHtml(doc.biographyHtml, `biography of ${doc.name}`),
    },
    tags: doc.seniorLeadership === true ? [seniorLeadershipLabel, ...departments] : departments,
  }
}

const groupHref = (group: string) => `${routes.team}?group=${group}#${listingId}`

export const loadTeamPage = async (locale: Locale) => {
  const [page, members, departments, countries] = await Promise.all([
    findGlobal('team-page', locale, 1),
    findAll('team-members', locale, { depth: 1, sort: 'order' }),
    findAll('departments', locale, { depth: 0, sort: 'teamOrder' }),
    findAll('countries', locale, { depth: 1, sort: 'code' }),
  ])
  const { seniorLeadershipLabel } = page.listing
  const heads = members
    .filter((member) => member.seniorLeadership === true)
    .sort((a, b) => orderOf(a) - orderOf(b))
  const rank = (member: Doc<'team-members'>) =>
    member.seniorLeadership === true ? heads.indexOf(member) : heads.length
  const selectedId = resolved(page.globe.selectedCountry, 'team page selected country').id
  const selected = required(
    countries.find((country) => country.id === selectedId),
    'team page selected country',
  )
  return {
    meta: pageMeta(page.meta, 'team page'),
    hero: {
      title: page.hero.title,
      lead: texts(page.hero.lead, 'team page hero lead'),
      stats: required(page.hero.stats, 'team page hero stats').map((stat): TeamStat => ({
        icon: icon(stat.icon),
        tone: stat.tone,
        value: stat.value,
        label: stat.label,
      })),
      image: {
        desktop: image(page.hero.image.desktop, 'team page hero image desktop'),
        mobile: image(page.hero.image.mobile, 'team page hero image mobile'),
      },
    },
    intro: {
      tag: page.intro.tag,
      title: page.intro.title,
      subline: page.intro.subline,
      actions: required(page.intro.actions, 'team page intro actions').map((action) => ({
        label: action.label,
        href: action.href,
        variant: action.variant,
        size: 'sm-tall' as const,
        arrow: action.arrow === true,
      })),
    },
    globe: {
      view: { lon: page.globe.view.longitude, lat: page.globe.view.latitude },
      selected: selected.code,
    },
    countries: countries.map((country): TeamCountry => ({
      code: country.code,
      name: country.name,
      count: country.teammates,
      lon: country.longitude,
      lat: country.latitude,
      photo: image(country.photo, `card photo of ${country.name}`),
      photoAlt: altOf(country.photo, `card photo of ${country.name}`),
    })),
    continents: {
      label: page.continents.label,
      items: required(page.continents.items, 'team page continents').map(({ value, label }) => ({
        value,
        label,
      })),
    },
    listing: {
      id: listingId,
      title: page.listing.title,
      mobileDescription: page.listing.mobileDescription,
      sort: {
        id: 'sort-team',
        values: sortValues,
        selected: 'a-z',
      },
      pageSize: { desktop: 16, mobile: 8 } satisfies PageSize,
    },
    filterGroups: [
      { label: t(locale, 'tabs.showAll'), href: groupHref('all'), active: true },
      { label: seniorLeadershipLabel, href: groupHref(seniorLeadershipGroup), active: false },
      ...departments.map((department) => ({
        label: department.teamLabel,
        href: groupHref(department.slug),
        active: false,
      })),
    ],
    members: [...members]
      .sort(
        (a, b) =>
          rank(a) - rank(b) ||
          a.lastName.localeCompare(b.lastName, locale, { sensitivity: 'base' }),
      )
      .map((member) => ({
        card: toMember(member, seniorLeadershipLabel, locale),
        rank: rank(member),
        sortName: member.lastName,
        group: facet([
          ...(member.seniorLeadership === true ? [seniorLeadershipGroup] : []),
          ...required(member.departments, `departments of ${member.name}`).map(
            (department) => resolved(department, `department of ${member.name}`).slug,
          ),
        ]),
      })),
  }
}
