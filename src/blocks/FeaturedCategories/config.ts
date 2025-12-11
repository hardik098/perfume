import type { Block } from 'payload'

export const FeaturedCategories: Block = {
  slug: 'featuredCategories',
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'LUXURY CATEGORIES',
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      defaultValue: 'Explore our curated collections',
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 6,
      admin: {
        step: 1,
      },
    },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'featured',
      options: [
        {
          label: 'Featured Categories',
          value: 'featured',
        },
        {
          label: 'Manual Selection',
          value: 'selection',
        },
        {
          label: 'All Categories',
          value: 'all',
        },
      ],
    },
    {
      name: 'selectedCategories',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'selection',
      },
      hasMany: true,
      label: 'Selected Categories',
      relationTo: 'categories',
    },
  ],
  interfaceName: 'FeaturedCategoriesBlock',
  labels: {
    plural: 'Featured Categories Sections',
    singular: 'Featured Categories Section',
  },
}

