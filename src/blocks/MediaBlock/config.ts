import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  fields: [
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Image (Desktop)',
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
      name: 'mobileMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Mobile Image',
      admin: {
        condition: (data, siblingData) => {
          const blockData = siblingData || data
          return blockData?.useResponsiveImages === true
        },
        description: 'Image shown on mobile devices (<768px)',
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
}
