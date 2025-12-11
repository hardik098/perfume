import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { DefaultDocumentIDType, slugField, Where } from 'payload'

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: {
    ...defaultCollection?.admin,
    defaultColumns: ['title', 'enableVariants', '_status', 'variants.variants'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'products',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'products',
        req,
      }),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInUSD: true,
    inventory: true,
    meta: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'description',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              label: false,
              required: false,
            },
            {
              name: 'gallery',
              type: 'array',
              minRows: 1,
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  admin: {
                    condition: (data) => {
                      return data?.enableVariants === true && data?.variantTypes?.length > 0
                    },
                  },
                  filterOptions: ({ data }) => {
                    if (data?.enableVariants && data?.variantTypes?.length) {
                      const variantTypeIDs = data.variantTypes.map((item: { id?: string } | string) => {
                        if (typeof item === 'object' && item?.id) {
                          return item.id
                        }
                        return item
                      }) as DefaultDocumentIDType[]

                      if (variantTypeIDs.length === 0)
                        return {
                          variantType: {
                            in: [],
                          },
                        }

                      const query: Where = {
                        variantType: {
                          in: variantTypeIDs,
                        },
                      }

                      return query
                    }

                    return {
                      variantType: {
                        in: [],
                      },
                    }
                  },
                },
              ],
            },

            {
              name: 'layout',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock],
            },
          ],
          label: 'Content',
        },
        {
          fields: [
            ...defaultCollection.fields,
            {
              name: 'relatedProducts',
              type: 'relationship',
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }

                // ID comes back as undefined during seeding so we need to handle that case
                return {
                  id: {
                    exists: true,
                  },
                }
              },
              hasMany: true,
              relationTo: 'products',
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Short Description',
              admin: {
                description: 'Brief description for product cards and previews',
              },
            },
            {
              name: 'originalPrice',
              type: 'number',
              label: 'Original Price',
              admin: {
                description: 'Original price before discount (for showing discounts)',
              },
            },
            {
              name: 'badges',
              type: 'array',
              label: 'Product Badges',
              fields: [
                {
                  name: 'text',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'type',
                  type: 'select',
                  options: [
                    { label: 'NEW', value: 'new' },
                    { label: 'BESTSELLER', value: 'bestseller' },
                    { label: 'SALE', value: 'sale' },
                    { label: 'LIMITED', value: 'limited' },
                    { label: 'EXCLUSIVE', value: 'exclusive' },
                  ],
                  required: true,
                },
                {
                  name: 'color',
                  type: 'select',
                  options: [
                    { label: 'Red', value: 'red' },
                    { label: 'Green', value: 'green' },
                    { label: 'Blue', value: 'blue' },
                    { label: 'Orange', value: 'orange' },
                    { label: 'Purple', value: 'purple' },
                  ],
                  defaultValue: 'red',
                },
              ],
            },
            {
              name: 'keyBenefits',
              type: 'richText',
              label: 'Key Benefits',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                  ]
                },
              }),
            },
            {
              name: 'howToUse',
              type: 'richText',
              label: 'How To Use',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                  ]
                },
              }),
            },
            {
              name: 'ingredients',
              type: 'richText',
              label: 'Ingredients',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                  ]
                },
              }),
            },
            {
              name: 'perfumeNotes',
              type: 'array',
              label: 'Perfume Notes',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'intensity',
                  type: 'select',
                  options: [
                    { label: 'Top Notes', value: 'top' },
                    { label: 'Middle Notes', value: 'middle' },
                    { label: 'Base Notes', value: 'base' },
                  ],
                  required: true,
                },
              ],
            },
            {
              name: 'giftOptions',
              type: 'array',
              label: 'Gift Options',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'price',
                  type: 'number',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                },
              ],
            },
            {
              name: 'features',
              type: 'array',
              label: 'Product Features',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                },
                {
                  name: 'icon',
                  type: 'text',
                  admin: {
                    description: 'Icon name or emoji (e.g., "⏱️", "✓", "🌿")',
                  },
                },
              ],
            },
            {
              name: 'faqs',
              type: 'array',
              label: 'Frequently Asked Questions',
              fields: [
                {
                  name: 'question',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'answer',
                  type: 'richText',
                  editor: lexicalEditor({
                    features: ({ rootFeatures }) => {
                      return [
                        ...rootFeatures,
                        FixedToolbarFeature(),
                        InlineToolbarFeature(),
                      ]
                    },
                  }),
                  required: true,
                },
              ],
            },
            {
              name: 'averageRating',
              type: 'number',
              label: 'Average Rating',
              admin: {
                description: 'Average rating (1-5)',
              },
              min: 1,
              max: 5,
            },
            {
              name: 'reviewCount',
              type: 'number',
              label: 'Review Count',
              defaultValue: 0,
            },
            {
              name: 'featured',
              type: 'checkbox',
              label: 'Featured Product',
              defaultValue: false,
            },
            {
              name: 'bestPairedWith',
              type: 'relationship',
              label: 'Best Paired With',
              hasMany: true,
              relationTo: 'products',
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }
                return {
                  id: {
                    exists: true,
                  },
                }
              },
            },
            {
              name: 'youMayAlsoLike',
              type: 'relationship',
              label: 'You May Also Like',
              hasMany: true,
              relationTo: 'products',
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }
                return {
                  id: {
                    exists: true,
                  },
                }
              },
            },
          ],
          label: 'Product Details',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'customTrustBadges',
      type: 'array',
      label: 'Custom Trust Badges',
      admin: {
        description: 'Override global trust badges for this product',
        condition: (data) => data?.enableCustomTrustBadges,
      },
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
      name: 'enableCustomTrustBadges',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Enable custom trust badges for this product',
      },
    },
    {
      name: 'customExclusiveOffers',
      type: 'array',
      label: 'Custom Exclusive Offers',
      admin: {
        description: 'Override global exclusive offers for this product',
        condition: (data) => data?.enableCustomExclusiveOffers,
      },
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
      name: 'enableCustomExclusiveOffers',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Enable custom exclusive offers for this product',
      },
    },
            {
              name: 'productType',
              type: 'select',
              label: 'Product Type',
              options: [
                { label: 'Perfume', value: 'perfume' },
                { label: 'Bath & Body', value: 'bath_body' },
                { label: 'Cosmetics', value: 'cosmetics' },
                { label: 'Skincare', value: 'skincare' },
                { label: 'Gift Set', value: 'gift_set' },
              ],
              required: true,
            },
            {
              name: 'gender',
              type: 'select',
              label: 'Gender',
              options: [
                { label: 'Men', value: 'men' },
                { label: 'Women', value: 'women' },
                { label: 'Unisex', value: 'unisex' },
              ],
            },
            {
              name: 'occasions',
              type: 'array',
              label: 'Occasions',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              name: 'productCollection',
              type: 'relationship',
              label: 'Product Collection',
              relationTo: 'productCollections',
              admin: {
                description: 'Select a product collection (e.g., Oud Collection, Attars, etc.)',
              },
            },
            {
              name: 'categories',
              type: 'relationship',
              admin: {
                position: 'sidebar',
                sortOptions: 'title',
              },
              hasMany: true,
              relationTo: 'categories',
            },
    slugField(),
  ],
})
