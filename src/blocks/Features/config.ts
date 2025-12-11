import type { Block } from 'payload'

export const Features: Block = {
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: {
    singular: 'Features Block',
    plural: 'Features Blocks',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
      defaultValue: 'WHY CHOOSE US?',
    },
    {
      name: 'features',
      type: 'array',
      label: 'Features',
      minRows: 1,
      maxRows: 8,
      required: true,
      fields: [
        {
          name: 'icon',
          type: 'upload',
          relationTo: 'media',
          label: 'Icon (Desktop)',
          admin: {
            description: 'This will be used as desktop icon if responsive mode is enabled',
          },
        },
        {
          name: 'useResponsiveIcons',
          type: 'checkbox',
          label: 'Use Different Icon for Mobile',
          defaultValue: false,
          admin: {
            description: 'Enable this to upload a separate mobile icon. Desktop will use the icon above.',
          },
        },
        {
          name: 'mobileIcon',
          type: 'upload',
          relationTo: 'media',
          label: 'Mobile Icon',
          admin: {
            condition: (data, siblingData) => {
              const featureData = siblingData || data
              return featureData?.useResponsiveIcons === true
            },
            description: 'Icon shown on mobile devices (<768px)',
          },
        },
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          required: true,
        },
      ],
    },
    {
      name: 'backgroundColor',
      type: 'select',
      label: 'Background Color',
      defaultValue: 'white',
      options: [
        {
          label: 'White',
          value: 'white',
        },
        {
          label: 'Light Gray',
          value: 'gray',
        },
        {
          label: 'Beige',
          value: 'beige',
        },
      ],
    },
  ],
}

