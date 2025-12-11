import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOrSelf } from '@/access/adminOrSelf'
import { publicAccess } from '@/access/publicAccess'
import { AUTH } from '@/lib/constants'

export const Users: CollectionConfig = {
  slug: 'users',
  // Enable Payload's built-in authentication for proper JWT token generations
  // Uses contactNumber as the primary authentication field (production-ready)
  auth: {
    tokenExpiration: AUTH.TOKEN_EXPIRATION, // 14 days
    verify: false, // Disable email verification (using phone-based auth)
    maxLoginAttempts: 5,
    lockTime: 600000, // 10 minutes lockout after max attempts
    useAPIKey: false,
    depth: 0,
    // Local strategy is enabled by default for email/password authentication
    // Payload will automatically hash passwords using bcrypt
    // and manage JWT tokens with proper signing and verification
  },
  access: {
    create: publicAccess, // Public signup allowed
    delete: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
  },
  admin: {
    group: 'User Data',
    defaultColumns: ['firstName', 'lastName', 'contactNumber'],
    useAsTitle: 'contactNumber',
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: false, // Not required - auto-generated from contactNumber for Payload compatibility
      admin: {
        hidden: true, // Hide from admin panel since we use contactNumber
      },
    },
    {
      name: 'username',
      type: 'text',
      required: false, // Not required - auto-generated from contactNumber for Payload compatibility
      unique: true,
      admin: {
        hidden: true, // Hide from admin panel since we use contactNumber
        description: 'Auto-generated username (not used for authentication)',
      },
    },
    {
      name: 'password',
      type: 'text',
      required: false, // Not required - auto-generated random password (never used, just for Payload compatibility)
      admin: {
        hidden: true, // Hide from admin panel - OTP-based auth doesn't use passwords
        description: 'Auto-generated random password (not used for authentication)',
      },
      // Password is hashed by Payload automatically when provided
      // We'll generate a random password that's never used
    },
    {
      name: 'firstName',
      type: 'text',
      required: false,
    },
    {
      name: 'lastName',
      type: 'text',
      required: false,
    },
    // contactNumber is our primary authentication identifier (OTP-based auth)
    {
      name: 'contactNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'User mobile phone number (primary authentication field)',
      },
    },
    {
      name: 'birthdate',
      type: 'date',
    },
    {
      name: 'gender',
      type: 'select',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
        { label: 'Other', value: 'other' },
        { label: 'Prefer not to say', value: 'prefer_not_to_say' },
      ],
    },
    // Orders relationship
    {
      name: 'orders',
      type: 'join',
      collection: 'orders',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    // Cart relationship
    {
      name: 'cart',
      type: 'join',
      collection: 'carts',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    // Addresses relationship
    {
      name: 'addresses',
      type: 'join',
      collection: 'addresses',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id'],
      },
    },
  ],
}

