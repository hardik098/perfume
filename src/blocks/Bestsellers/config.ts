import type { Block } from 'payload'

export const Bestsellers: Block = {
  slug: 'bestsellers',
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'BESTSELLERS',
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      defaultValue: "Our customers' favorite fragrances",
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 8,
      admin: {
        step: 1,
      },
    },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'badge',
      options: [
        {
          label: 'Bestseller Badge',
          value: 'badge',
        },
        {
          label: 'Manual Selection',
          value: 'selection',
        },
        {
          label: 'Recent Products',
          value: 'recent',
        },
      ],
    },
    {
      name: 'selectedProducts',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'selection',
      },
      hasMany: true,
      label: 'Selected Products',
      relationTo: 'products',
    },
  ],
  interfaceName: 'BestsellersBlock',
  labels: {
    plural: 'Bestsellers Sections',
    singular: 'Bestsellers Section',
  },
}

