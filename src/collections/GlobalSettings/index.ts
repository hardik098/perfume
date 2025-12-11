import type { CollectionConfig } from 'payload'

export const GlobalSettings: CollectionConfig = {
  slug: 'global-settings',
  admin: {
    useAsTitle: 'siteName',
    description: 'Manage global site settings and configurations',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      defaultValue: 'Your Brand',
    },
    {
      name: 'siteDescription',
      type: 'textarea',
    },
    {
      name: 'trustBadges',
      type: 'array',
      label: 'Trust Badges',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'text',
        },
        {
          name: 'icon',
          type: 'text',
          admin: {
            description: 'Icon name or emoji (e.g., "LL", "IF", "IO", "MI")',
          },
        },
        {
          name: 'color',
          type: 'select',
          options: [
            { label: 'Green', value: 'green' },
            { label: 'Blue', value: 'blue' },
            { label: 'Purple', value: 'purple' },
            { label: 'Orange', value: 'orange' },
            { label: 'Red', value: 'red' },
            { label: 'Yellow', value: 'yellow' },
          ],
          defaultValue: 'green',
        },
      ],
    },
    {
      name: 'exclusiveOffers',
      type: 'array',
      label: 'Exclusive Offers',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'text',
          required: true,
        },
        {
          name: 'price',
          type: 'number',
          required: true,
        },
        {
          name: 'isActive',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'buttonText',
          type: 'text',
          defaultValue: 'Select',
        },
      ],
    },
    {
      name: 'shippingInfo',
      type: 'group',
      fields: [
        {
          name: 'freeShippingThreshold',
          type: 'number',
          defaultValue: 500,
        },
        {
          name: 'freeShippingText',
          type: 'text',
          defaultValue: 'Free shipping on orders over ₹500',
        },
        {
          name: 'shippingIcon',
          type: 'text',
          defaultValue: 'Truck',
        },
      ],
    },
    {
      name: 'productPageSettings',
      type: 'group',
      fields: [
        {
          name: 'showCustomerPhotos',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'customerPhotosTitle',
          type: 'text',
          defaultValue: 'Customer Photos & Videos',
        },
        {
          name: 'showRelatedProducts',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'showBestPairedWith',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'showYouMayAlsoLike',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'personalizationSettings',
      type: 'group',
      label: 'Personalization Settings',
      fields: [
        {
          name: 'enablePersonalization',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'personalizationTitle',
          type: 'text',
          defaultValue: 'Personalize Product',
        },
        {
          name: 'personalizationDescription',
          type: 'text',
          defaultValue: 'Add your name or message for just ₹15 (extra - prepaid only)',
        },
        {
          name: 'personalizationPrice',
          type: 'number',
          defaultValue: 15,
        },
        {
          name: 'personalizationIcon',
          type: 'text',
          defaultValue: 'pencil',
        },
      ],
    },
  ],
}
