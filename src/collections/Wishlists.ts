import type { CollectionConfig } from 'payload'
import { customerAccess, customerCreateAccess } from '@/access/customerAccess'
import { authenticateFromHeaders } from '@/lib/auth/jwt-utils'

export const Wishlists: CollectionConfig = {
  slug: 'wishlists',
  access: {
    read: customerAccess,
    create: customerCreateAccess,
    update: customerAccess,
    delete: customerAccess,
  },
  admin: {
    useAsTitle: 'product',
    group: 'User Data',
    defaultColumns: ['user', 'product', 'addedAt'],
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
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
      name: 'addedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date(),
      admin: {
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Auto-populate user from authenticated request
        if (operation === 'create' && !data.user) {
          // First try req.user
          if (req.user) {
            data.user = req.user.id
          } else {
            // If req.user is not set, extract user ID from JWT token
            const decoded = authenticateFromHeaders(req.headers)
            if (decoded?.collection === 'users') {
              data.user = decoded.id
            }
          }
        }

        if (operation === 'create' && data.user && data.product) {
          // Check if this product is already in user's wishlist
          const existing = await req.payload.find({
            collection: 'wishlists',
            where: {
              and: [
                {
                  user: {
                    equals: data.user,
                  },
                },
                {
                  product: {
                    equals: data.product,
                  },
                },
              ],
            },
            limit: 1,
          })

          if (existing.docs.length > 0) {
            // Product already in wishlist, don't create duplicate
            return null
          }
        }
        return data
      },
    ],
  },
}
