import type { CollectionConfig } from 'payload'

import { publicRead } from '../../access'
import { plainText, text, textarea } from '../../fields'
import { day } from './fields'

const urlPattern = /^https?:\/\/\S+$/

export const ExternalOutputs: CollectionConfig = {
  slug: 'external-outputs',
  labels: { singular: 'External output', plural: 'External outputs' },
  access: publicRead,
  defaultSort: '-date',
  admin: {
    group: 'Outputs',
    useAsTitle: 'title',
    defaultColumns: ['title', 'source', 'date'],
    description:
      'Social media posts, newspaper articles and other coverage published elsewhere. Listed in the "Outputs" section of /outputs/publications under "Show All", together with the publications marked "List in the Outputs section", newest first. Saving updates the site.',
  },
  fields: [
    text('title', {
      required: true,
      description: 'Card title.',
    }),
    textarea('excerpt', {
      required: true,
      label: 'Short text',
      description: 'Text on the card, up to three lines.',
    }),
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'Link',
      admin: {
        description: 'Full URL of the post or article (https://…). The card opens it in a new tab.',
      },
      validate: (value: unknown) =>
        typeof value === 'string' && urlPattern.test(value)
          ? true
          : 'Enter a full URL starting with http:// or https://',
    },
    {
      type: 'row',
      fields: [
        day('date', {
          label: 'Date',
          description:
            'Date of the original post or article. Shown on the card and sorts the section, newest first.',
        }),
        plainText('source', {
          required: true,
          label: 'Source',
          description:
            'Where it was published, for example "LinkedIn" or the name of the newspaper. Shown at the bottom of the card.',
        }),
      ],
    },
  ],
}
