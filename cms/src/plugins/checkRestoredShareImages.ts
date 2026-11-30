import { APIError, type GlobalBeforeOperationHook, type Plugin } from 'payload'
import { getObjectDotNotation } from 'payload/shared'

import { shareImageValueProblem } from '../fields/shareImage'
import { shareImagePaths } from '../hooks/shareImagePaths'

interface RestoreArgs {
  id: number
  draft: boolean
}

const checkRestored: GlobalBeforeOperationHook = async ({ args, global, operation, req }) => {
  if (operation !== 'restoreVersion') return args
  const { id, draft }: RestoreArgs = args
  const paths = shareImagePaths(global.flattenedFields, '')
  if (draft || paths.length === 0) return args
  const { version } = await req.payload.findGlobalVersionByID({
    slug: global.slug,
    id,
    depth: 0,
    req,
  })
  for (const path of paths) {
    const problem = await shareImageValueProblem(getObjectDotNotation({ ...version }, path), req)
    if (problem !== null)
      throw new APIError(
        `The share image of this version does not fit. ${problem}`,
        400,
        null,
        true,
      )
  }
  return args
}

export const checkRestoredShareImages: Plugin = (config) => ({
  ...config,
  globals: config.globals?.map((global) => ({
    ...global,
    hooks: {
      ...global.hooks,
      beforeOperation: [...(global.hooks?.beforeOperation ?? []), checkRestored],
    },
  })),
})
