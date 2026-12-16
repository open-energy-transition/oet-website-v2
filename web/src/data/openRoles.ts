export type JobTheme =
  | 'finance'
  | 'people-and-culture'
  | 'software-engineering'
  | 'research-and-market-development'
  | 'modeling-tools-and-data'
  | 'energy-system-modeling'
  | 'miscellaneous'

export interface OpenRole {
  title: string
  location: string
  department: string | null
  office: string | null
  href: string
  theme: JobTheme
}

interface GreenhouseJob {
  title: string
  absolute_url: string
  location: { name: string }
  departments: { name: string }[]
  offices: { name: string }[]
}

const board = 'https://boards-api.greenhouse.io/v1/boards/openenergytransition/jobs?content=true'

const themes = new Map<string, JobTheme>([
  ['Energy System Modeling', 'energy-system-modeling'],
  ['Energy Tools & Data', 'modeling-tools-and-data'],
  ['Finance', 'finance'],
  ['People', 'people-and-culture'],
  ['Research & Market Development', 'research-and-market-development'],
  ['Software Development', 'software-engineering'],
])

const named = (items: { name: string }[]): string | null =>
  items.length === 0 ? null : items.map(({ name }) => name).join(', ')

const themeOf = ({ departments }: GreenhouseJob): JobTheme => {
  for (const { name } of departments) {
    const theme = themes.get(name)
    if (theme !== undefined) return theme
  }
  return 'miscellaneous'
}

export const loadOpenRoles = async (): Promise<OpenRole[]> => {
  const response = await fetch(board)
  if (!response.ok) throw new Error(`Greenhouse answered ${response.status} for the job board`)
  const { jobs }: { jobs: GreenhouseJob[] } = await response.json()
  return jobs
    .map((job) => ({
      title: job.title.trim(),
      location: job.location.name,
      department: named(job.departments),
      office: named(job.offices),
      href: job.absolute_url,
      theme: themeOf(job),
    }))
    .sort((a, b) => a.title.localeCompare(b.title))
}
