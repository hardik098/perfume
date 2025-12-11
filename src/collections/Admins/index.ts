import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { AUTH } from '@/lib/constants'

export const Admins: CollectionConfig = {
  slug: 'admins',
  access: {
    // All admins have full access to admin collection
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  admin: {
    group: 'Admin',
    defaultColumns: ['email'],
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: AUTH.TOKEN_EXPIRATION,
  },
  fields: [],
}

