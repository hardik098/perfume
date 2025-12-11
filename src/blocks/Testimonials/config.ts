import type { Block } from 'payload'

export const Testimonials: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'WHAT OUR CUSTOMERS HAVE TO SAY',
      admin: {
        description: 'Main heading for the testimonials section',
      },
    },
    {
      name: 'testimonials',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'profileImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Profile Image (Desktop)',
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
            description: 'Enable this to upload a separate mobile profile image. Desktop will use the image above.',
          },
        },
        {
          name: 'mobileProfileImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Mobile Profile Image',
          admin: {
            condition: (data, siblingData) => {
              const testimonialData = siblingData || data
              return testimonialData?.useResponsiveImages === true
            },
            description: 'Profile image shown on mobile devices (<768px)',
          },
        },
        {
          name: 'rating',
          type: 'number',
          required: true,
          min: 1,
          max: 5,
          defaultValue: 5,
          admin: {
            description: 'Star rating (1-5)',
          },
        },
        {
          name: 'reviewText',
          type: 'textarea',
          required: true,
          admin: {
            description: 'Customer review text',
          },
        },
        {
          name: 'customerName',
          type: 'text',
          required: true,
          admin: {
            description: 'Customer name',
          },
        },
        {
          name: 'instagramHandle',
          type: 'text',
          admin: {
            description: 'Instagram handle (optional, e.g., @username)',
          },
        },
        {
          name: 'isFeatured',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Make this testimonial featured (larger, centered)',
          },
        },
      ],
    },
    {
      name: 'showWhatsApp',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Show WhatsApp icon in bottom right corner',
      },
    },
    {
      name: 'whatsappNumber',
      type: 'text',
      admin: {
        condition: (data) => data.showWhatsApp === true,
        description: 'WhatsApp number (with country code, e.g., +919876543210)',
      },
    },
  ],
}


