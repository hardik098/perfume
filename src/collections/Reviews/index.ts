import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { CollectionConfig } from 'payload'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'customerName',
    defaultColumns: ['customerName', 'product', 'rating', 'verified', 'createdAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'reviews',
          req,
        }),
    },
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'customerName',
      type: 'text',
      required: true,
      label: 'Customer Name',
    },
    {
      name: 'customerEmail',
      type: 'email',
      required: true,
      label: 'Customer Email',
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      label: 'Rating',
      admin: {
        description: 'Rating from 1 to 5 stars',
      },
    },
    {
      name: 'reviewText',
      type: 'textarea',
      required: true,
      label: 'Review Text',
    },
    {
      name: 'verified',
      type: 'checkbox',
      label: 'Verified Purchase',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'approved',
      type: 'checkbox',
      label: 'Approved',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Reviews are auto-approved by default',
      },
    },
  ],
  timestamps: true,
  access: {
    read: () => true,
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
}
