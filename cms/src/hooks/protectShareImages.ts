import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type CollectionSlug,
  type GlobalSlug,
  type PayloadRequest,
  type Where,
} from 'payload'
import { getObjectDotNotation } from 'payload/shared'

import { shareImageProblem } from '../fields/shareImageRules'
import { shareImagePaths } from './shareImagePaths'

const usedInCollection = async (req: PayloadRequest, collection: CollectionSlug, id: number) => {
  const { flattenedFields } = req.payload.collections[collection].config
  const paths = shareImagePaths(flattenedFields, '')
  if (paths.length === 0) return false
  const inUse: Where = { or: paths.map((path) => ({ [path]: { equals: id } })) }
  const hasDrafts = flattenedFields.some(({ name }) => name === '_status')
  const { totalDocs } = await req.payload.count({
    collection,
    where: hasDrafts ? { and: [inUse, { _status: { equals: 'published' } }] } : inUse,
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
  new APIError(`This image is the share image of a published page. ${reason}`, 400, null, true)

const mediaIds = async (
  { id, where }: { id?: number | string; where?: Where },
  req: PayloadRequest,
) => {
  if (id !== undefined) {
    if (typeof id !== 'number') throw new Error('The media id is not a number')
    return [id]
  }
  if (where === undefined) throw new Error('The media update has no id and no filter')
  const { docs } = await req.payload.find({
    collection: 'media',
    where,
    depth: 0,
    pagination: false,
    req,
  })
  return docs.map((doc) => doc.id)
}

export const keepShareImageFile: CollectionBeforeOperationHook = async ({
  args,
  operation,
  req,
}) => {
  if (operation !== 'update' || !req.file) return args
  for (const id of await mediaIds(args, req))
    if (await usedAsShareImage(req, id))
      throw refusal('Its file cannot be replaced. Upload a new image and choose it on that page.')
  return args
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
