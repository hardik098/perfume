import 'dotenv/config'

import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { s3Storage } from '@payloadcms/storage-s3'

import {
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  IndentFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { adminOrCustomerOwner } from '@/access/adminOrCustomerOwner'
import { customerOrAdminCreateAccess } from '@/access/adminOrCustomerOwnerWithCreate'
import { Admins } from '@/collections/Admins'
import { Categories } from '@/collections/Categories'
import { GlobalSettings } from '@/collections/GlobalSettings'
import { Media } from '@/collections/Media'
import { OTPs } from '@/collections/OTPs'
import { Pages } from '@/collections/Pages'
import { ProductCollections } from '@/collections/ProductCollections'
import { Reviews } from '@/collections/Reviews'
import { Users } from '@/collections/Users'
import { Wishlists } from '@/collections/Wishlists'
import { Footer } from '@/globals/Footer'
import { Header } from '@/globals/Header'
import { authenticateFromHeaders } from '@/lib/auth/jwt-utils'
import { plugins } from './plugins'
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUri = process.env.DATABASE_URI
if (!databaseUri) {
  throw new Error('DATABASE_URI environment variable is required')
}

const payloadSecret = process.env.PAYLOAD_SECRET
if (!payloadSecret) {
  throw new Error('PAYLOAD_SECRET environment variable is required')
}

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeLogin` statement on line 15.
      beforeLogin: ['@/components/BeforeLogin#BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeDashboard` statement on line 15.
      beforeDashboard: ['@/components/BeforeDashboard#BeforeDashboard'],
    },
    user: Admins.slug, // Admins collection for admin panel authentication
  },
  onInit: async (payload) => {
    // Helper function to sync inventory
    async function syncInventoryOnOrderChange(
      order: { items?: Array<{ product?: string | { id: string }; variant?: string | { id: string }; quantity: number }> },
      action: 'deduct' | 'restore',
      payloadInstance: typeof payload,
    ) {
      if (!order.items) return

      for (const item of order.items) {
        const productId = typeof item.product === 'object' ? item.product?.id : item.product
        const variantId = typeof item.variant === 'object' ? item.variant?.id : item.variant

        if (!productId) continue

        try {
          const product = await payloadInstance.findByID({
            collection: 'products',
            id: productId,
            overrideAccess: true,
          })

          if (variantId && product.enableVariants) {
            // Update variant inventory
            const variants = product.variants?.docs || []
            const variant = variants.find((v) => {
              const vId = typeof v === 'object' ? v.id : v
              return vId === variantId
            })

            if (variant && typeof variant === 'object') {
              const currentInventory = variant.inventory || 0
              const newInventory = action === 'deduct' 
                ? Math.max(0, currentInventory - item.quantity)
                : currentInventory + item.quantity

              await payloadInstance.update({
                collection: 'variants',
                id: variant.id,
                data: { inventory: newInventory },
                overrideAccess: true,
              })
            }
          } else {
            // Update product inventory
            const currentInventory = product.inventory || 0
            const newInventory = action === 'deduct'
              ? Math.max(0, currentInventory - item.quantity)
              : currentInventory + item.quantity

            await payloadInstance.update({
              collection: 'products',
              id: productId,
              data: { inventory: newInventory },
              overrideAccess: true,
            })
          }
        } catch (error) {
          console.error(`Error syncing inventory for product ${productId}:`, error)
        }
      }
    }

    // Apply custom access control and hooks to addresses collection after plugin initialization
    const addressesCollection = payload.collections.addresses
    if (addressesCollection) {
      // Override access control
      addressesCollection.config.access = {
        ...addressesCollection.config.access,
        create: customerOrAdminCreateAccess,
        read: adminOrCustomerOwner,
        update: adminOrCustomerOwner,
        delete: adminOrCustomerOwner,
      }

      // Add beforeOperation hook to set req.user from JWT token if not already set
      const existingBeforeOperation = addressesCollection.config.hooks?.beforeOperation || []
      addressesCollection.config.hooks = {
        ...addressesCollection.config.hooks,
        beforeOperation: [
          ...existingBeforeOperation,
          async ({ operation, req }) => {
            // Only set req.user if it's not already set and we have a valid JWT token
            if (!req.user && operation === 'create') {
              const decoded = authenticateFromHeaders(req.headers)
              
              if (decoded?.collection === 'users') {
                // Fetch the user and set it on req.user
                try {
                  const user = await payload.findByID({
                    collection: 'users',
                    id: decoded.id,
                  })
                  if (user) {
                    // Set req.user to match Payload's expected format
                    req.user = {
                      ...user,
                      collection: 'users',
                    } as never
                  }
                } catch (_error) {
                  // If user not found, leave req.user undefined
                }
              }
            }
          },
        ],
      }

      // Add beforeChange hook to auto-populate customer field
      const existingBeforeChange = addressesCollection.config.hooks?.beforeChange || []
      addressesCollection.config.hooks = {
        ...addressesCollection.config.hooks,
        beforeChange: [
          ...existingBeforeChange,
          async ({ data, operation, req }) => {
            if (operation === 'create' && !data.customer) {
              if (req.user?.id && 'collection' in req.user && req.user.collection === 'users') {
                data.customer = req.user.id
              } else {
                const decoded = authenticateFromHeaders(req.headers)
                if (decoded?.collection === 'users') {
                  data.customer = decoded.id
                }
              }
            }
            return data
          },
        ],
      }
    }

    // Also apply to orders collection
    const ordersCollection = payload.collections.orders
    if (ordersCollection) {
      ordersCollection.config.access = {
        ...ordersCollection.config.access,
        create: customerOrAdminCreateAccess,
        read: adminOrCustomerOwner,
        update: adminOrCustomerOwner,
        delete: adminOrCustomerOwner,
      }

      // Add beforeOperation hook to set req.user from JWT token if not already set
      const existingBeforeOperation = ordersCollection.config.hooks?.beforeOperation || []
      ordersCollection.config.hooks = {
        ...ordersCollection.config.hooks,
        beforeOperation: [
          ...existingBeforeOperation,
          async ({ operation, req }) => {
            // Only set req.user if it's not already set and we have a valid JWT token
            if (!req.user && (operation === 'create' || operation === 'read' || operation === 'update')) {
              const decoded = authenticateFromHeaders(req.headers)
              
              if (decoded?.collection === 'users') {
                // Fetch the user and set it on req.user
                try {
                  const user = await payload.findByID({
                    collection: 'users',
                    id: decoded.id,
                  })
                  if (user) {
                    // Set req.user to match Payload's expected format
                    req.user = {
                      ...user,
                      collection: 'users',
                    } as never
                  }
                } catch (_error) {
                  // If user not found, leave req.user undefined
                }
              }
            }
          },
        ],
      }

      // Add custom fields to orders collection
      const existingFields = ordersCollection.config.fields || []
      ordersCollection.config.fields = [
        ...existingFields,
        {
          name: 'trackingNumber',
          type: 'text',
          admin: {
            description: 'Shipping tracking number',
            position: 'sidebar',
          },
        },
        {
          name: 'cancellationReason',
          type: 'text',
          admin: {
            description: 'Reason for order cancellation',
            position: 'sidebar',
            condition: (data) => data?.status === 'cancelled',
          },
        },
        {
          name: 'statusHistory',
          type: 'array',
          admin: {
            description: 'Order status change history',
            readOnly: true,
            hidden: true,
          },
          fields: [
            {
              name: 'status',
              type: 'text',
              required: true,
            },
            {
              name: 'changedAt',
              type: 'date',
              required: true,
            },
            {
              name: 'changedBy',
              type: 'text',
            },
            {
              name: 'notes',
              type: 'text',
            },
          ],
        },
        {
          name: 'razorpayOrderId',
          type: 'text',
          admin: {
            description: 'Razorpay order ID',
            position: 'sidebar',
            readOnly: true,
          },
        },
        {
          name: 'razorpayPaymentId',
          type: 'text',
          admin: {
            description: 'Razorpay payment ID',
            position: 'sidebar',
            readOnly: true,
          },
        },
      ]

      const existingBeforeChange = ordersCollection.config.hooks?.beforeChange || []
      const existingAfterChange = ordersCollection.config.hooks?.afterChange || []
      
      ordersCollection.config.hooks = {
        ...ordersCollection.config.hooks,
        beforeChange: [
          ...existingBeforeChange,
          async ({ data, operation, req, originalDoc }) => {
            if (operation === 'create' && !data.customer) {
              if (req.user?.id && 'collection' in req.user && req.user.collection === 'users') {
                data.customer = req.user.id
              } else {
                const decoded = authenticateFromHeaders(req.headers)
                if (decoded?.collection === 'users') {
                  data.customer = decoded.id
                }
              }
            }

            // Track status changes
            if (operation === 'update' && originalDoc && data.status && originalDoc.status !== data.status) {
              const statusHistory = originalDoc.statusHistory || []
              statusHistory.push({
                status: data.status,
                changedAt: new Date().toISOString(),
                changedBy: req.user?.id 
                  ? (req.user.collection === 'admins' ? 'admin' : 'customer')
                  : 'system',
                notes: data.cancellationReason || undefined,
              })
              data.statusHistory = statusHistory
            }

            // Initialize status history on create
            if (operation === 'create' && !data.statusHistory) {
              data.statusHistory = [
                {
                  status: data.status || 'processing',
                  changedAt: new Date().toISOString(),
                  changedBy: 'system',
                },
              ]
            }

            return data
          },
        ],
        afterChange: [
          ...existingAfterChange,
          async ({ doc, operation, previousDoc }) => {
            // Sync inventory when order status changes
            if (operation === 'update' && previousDoc) {
              const previousStatus = previousDoc.status
              const currentStatus = doc.status

              // Deduct inventory when order moves to 'completed'
              if (previousStatus !== 'completed' && currentStatus === 'completed' && doc.items) {
                await syncInventoryOnOrderChange(doc, 'deduct', payload)
              }
              
              // Restore inventory when order is cancelled or refunded
              if ((previousStatus === 'completed' || previousStatus === 'processing') && 
                  (currentStatus === 'cancelled' || currentStatus === 'refunded') && 
                  doc.items) {
                await syncInventoryOnOrderChange(doc, 'restore', payload)
              }
            } else if (operation === 'create' && doc.status === 'completed' && doc.items) {
              // Deduct inventory on order creation if already completed
              await syncInventoryOnOrderChange(doc, 'deduct', payload)
            }
          },
        ],
      }
    }
  },
  collections: [Users, Admins, Pages, Categories, Media, Reviews, GlobalSettings, ProductCollections, Wishlists, OTPs],
  db: mongooseAdapter({
    url: databaseUri,
    connectOptions: {
      connectTimeoutMS: 60000, // 60 seconds connection timeout
      serverSelectionTimeoutMS: 60000, // 60 seconds server selection timeout
      socketTimeoutMS: 90000, // 90 seconds socket timeout
      maxPoolSize: 20, // Maximum number of connections in the pool
      minPoolSize: 2, // Minimum number of connections in the pool
      maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      heartbeatFrequencyMS: 10000, // Send heartbeat every 10 seconds
      retryWrites: true,
      retryReads: true,
    },
  }),
  editor: lexicalEditor({
    features: () => {
      return [
        UnderlineFeature(),
        BoldFeature(),
        ItalicFeature(),
        OrderedListFeature(),
        UnorderedListFeature(),
        LinkFeature({
          enabledCollections: ['pages'],
          fields: ({ defaultFields }) => {
            const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
              if ('name' in field && field.name === 'url') return false
              return true
            })

            return [
              ...defaultFieldsWithoutUrl,
              {
                name: 'url',
                type: 'text',
                admin: {
                  condition: ({ linkType }) => linkType !== 'internal',
                },
                label: ({ t }) => t('fields:enterURL'),
                required: true,
              },
            ]
          },
        }),
        IndentFeature(),
        EXPERIMENTAL_TableFeature(),
      ]
    },
  }),
  // Note: Email adapter removed - using mobile-based authentication
  endpoints: [],
  globals: [Header, Footer],
  plugins: [
    ...plugins,
    // S3 Storage configuration for Cloudflare R2
    // R2 is S3-compatible, so we use the S3 storage adapter
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.R2_BUCKET_NAME || 'products',
      config: {
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
        endpoint: process.env.R2_ENDPOINT || '',
        region: 'auto',
        forcePathStyle: true,
      },
    }),
  ],
  secret: payloadSecret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  // Sharp is now an optional dependency -
  // if you want to resize images, crop, set focal point, etc.
  // make sure to install it and pass it to the config.
  // sharp,
})
