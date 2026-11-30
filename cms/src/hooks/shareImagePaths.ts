import type { FlattenedField } from 'payload'

export const shareImagePaths = (fields: FlattenedField[], parent: string): string[] =>
  fields.flatMap((field) => {
    if (field.type === 'group' || (field.type === 'tab' && 'name' in field))
      return shareImagePaths(field.flattenedFields, `${parent}${field.name}.`)
    return field.type === 'upload' && field.custom?.shareImage === true
      ? [`${parent}${field.name}`]
      : []
  })
