import type { Block } from 'payload'

export const HeroSlider: Block = {
  slug: 'heroSlider',
  fields: [
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image (Desktop)',
          required: true,
          admin: {
            description: 'This will be used as desktop image if responsive mode is enabled',
          },
        },
        {
          name: 'useResponsiveImages',
          type: 'checkbox',
          label: 'Use Different Image for Mobile',
          defaultValue: false,
          admin: {
            description: 'Enable this to upload a separate mobile image. Desktop will use the image above.',
          },
        },
        {
          name: 'mobileImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Mobile Image',
          admin: {
            condition: (data, siblingData) => {
              const slideData = siblingData || data
              return slideData?.useResponsiveImages === true
            },
            description: 'Image shown on mobile devices (<768px)',
          },
        },
        {
          name: 'link',
          type: 'text',
          required: false,
          admin: {
            description: 'URL that will be linked when clicking on the image',
          },
        },
        {
          name: 'altText',
          type: 'text',
          label: 'Alt Text',
          admin: {
            description: 'Alternative text for accessibility',
          },
        },
      ],
    },
    {
      name: 'autoplay',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'autoplayInterval',
      type: 'number',
      defaultValue: 5000,
      admin: {
        description: 'Time in milliseconds between slides',
        step: 1000,
      },
    },
  ],
  interfaceName: 'HeroSliderBlock',
  labels: {
    plural: 'Hero Sliders',
    singular: 'Hero Slider',
  },
}

