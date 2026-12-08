export interface PageMeta {
  title: string
  description: string
}

export const pageMeta = (meta: PageMeta): PageMeta => ({
  title: meta.title,
  description: meta.description,
})
