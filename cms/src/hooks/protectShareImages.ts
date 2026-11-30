import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type CollectionSlug,
  type FlattenedField,
  type GlobalSlug,
  type PayloadRequest,
} from 'payload'
import { getObjectDotNotation } from 'payload/shared'

import { shareImageProblem } from '../fields/shareImage'

const shareImagePaths = (fields: FlattenedField[], parent: string): string[] =>
  fields.flatMap((field) => {
    if (field.type === 'group' || (field.type === 'tab' && 'name' in field))
      return shareImagePaths(field.flattenedFields, `${parent}${field.name}.`)
    return field.type === 'upload' && field.custom?.shareImage === true
      ? [`${parent}${field.name}`]
      : []
  })

const usedInCollection = async (req: PayloadRequest, collection: CollectionSlug, id: number) => {
  const paths = shareImagePaths(req.payload.collections[collection].config.flattenedFields, '')
  if (paths.length === 0) return false
  const { totalDocs } = await req.payload.count({
    collection,
    where: { or: paths.map((path) => ({ [path]: { equals: id } })) },
    req,
  })
  return totalDocs > 0
}

const usedInGlobal = async (req: PayloadRequest, slug: GlobalSlug, id: number) => {
  const global = req.payload.globals.config.find((config) => config.slug === slug)
  if (global === undefined) throw new Error(`Unknown global ${slug}`)
  const paths = shareImagePaths(global.flattenedFields, '')
  if (paths.length === 0) return false
  const doc = await req.payload.findGlobal({ slug, depth: 0, req })
  return paths.some((path) => getObjectDotNotation({ ...doc }, path) === id)
}

const usedAsShareImage = async (req: PayloadRequest, id: number) => {
  for (const collection of Object.keys(req.payload.collections) as CollectionSlug[])
    if (await usedInCollection(req, collection, id)) return true
  for (const { slug } of req.payload.globals.config)
    if (await usedInGlobal(req, slug as GlobalSlug, id)) return true
  return false
}

const refusal = (reason: string) =>
  new APIError(`This image is the share image of a page. ${reason}`, 400, null, true)

export const keepShareImageFile: CollectionBeforeOperationHook = async ({
  args,
  operation,
  req,
}) => {
  if (operation !== 'update' || !req.file || !('id' in args)) return args
  if (typeof args.id !== 'number') throw new Error('The media id is not a number')
  if (!(await usedAsShareImage(req, args.id))) return args
  throw refusal('Its file cannot be replaced. Upload a new image and choose it on that page.')
}

export const keepShareImageEligible: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation === 'create') return data
  const problem = shareImageProblem({ ...originalDoc, ...data })
  if (problem === null || !(await usedAsShareImage(req, originalDoc.id))) return data
  throw refusal(problem)
}
