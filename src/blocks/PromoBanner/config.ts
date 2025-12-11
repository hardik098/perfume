import type { Block } from 'payload'

export const PromoBanner: Block = {
  slug: 'promoBanner',
  fields: [
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      label: 'Promo Items',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          defaultValue: 'FREE Gift on all PREPAID Orders',
          label: 'Promotional Text',
        },
        {
          name: 'backgroundColor',
          type: 'select',
          defaultValue: 'black',
          options: [
            { label: 'Black', value: 'black' },
            { label: 'Dark', value: 'dark' },
            { label: 'Red', value: 'red' },
            { label: 'Blue', value: 'blue' },
            { label: 'Green', value: 'green' },
            { label: 'Purple', value: 'purple' },
            { label: 'Gray', value: 'gray' },
          ],
          required: true,
          label: 'Background Color',
        },
        {
          name: 'textColor',
          type: 'select',
          defaultValue: 'white',
          options: [
            { label: 'White', value: 'white' },
            { label: 'Black', value: 'black' },
            { label: 'Yellow', value: 'yellow' },
          ],
          required: true,
          label: 'Text Color',
        },
      ],
    },
    {
      name: 'autoplay',
      type: 'checkbox',
      defaultValue: true,
      label: 'Auto Play',
      admin: {
        description: 'Automatically rotate through promo items',
      },
    },
    {
      name: 'autoplayInterval',
      type: 'number',
      defaultValue: 5000,
      label: 'Auto Play Interval',
      admin: {
        description: 'Time in milliseconds between slides',
        step: 1000,
      },
    },
    {
      name: 'isSticky',
      type: 'checkbox',
      defaultValue: true,
      label: 'Sticky Position',
      admin: {
        description: 'Make the banner stick to the top when scrolling',
      },
    },
  ],
  interfaceName: 'PromoBannerBlock',
  labels: {
    plural: 'Promo Banners',
    singular: 'Promo Banner',
  },
}
