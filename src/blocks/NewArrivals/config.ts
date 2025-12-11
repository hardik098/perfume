import type { Block } from 'payload'

export const NewArrivals: Block = {
  slug: 'newArrivals',
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'NEW ARRIVALS',
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      defaultValue: 'Discover our latest collection',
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
          label: 'New Badge',
          value: 'badge',
        },
        {
          label: 'Manual Selection',
          value: 'selection',
        },
        {
          label: 'Most Recent',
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
  interfaceName: 'NewArrivalsBlock',
  labels: {
    plural: 'New Arrivals Sections',
    singular: 'New Arrivals Section',
  },
}

