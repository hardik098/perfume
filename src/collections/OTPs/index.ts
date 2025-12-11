import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { publicAccess } from '@/access/publicAccess'

export const OTPs: CollectionConfig = {
  slug: 'otps',
  access: {
    create: publicAccess, // Anyone can request OTP
    read: adminOnly, // Only admins can view OTPs
    update: adminOnly,
    delete: adminOnly,
  },
  admin: {
    hidden: true, // Hide from admin UI for security
  },
  fields: [
    {
      name: 'contactNumber',
      type: 'text',
      required: true,
      index: true, // Fast lookups
      admin: {
        hidden: true,
      },
    },
    {
      name: 'otp',
      type: 'text',
      required: true,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'purpose',
      type: 'select',
      required: true,
      options: [
        { label: 'Login', value: 'login' },
        { label: 'Signup', value: 'signup' },
        { label: 'Verification', value: 'verification' },
        { label: 'Password Reset', value: 'password_reset' },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
      index: true, // For TTL index
      admin: {
        hidden: true,
      },
    },
    {
      name: 'attempts',
      type: 'number',
      defaultValue: 0,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'maxAttempts',
      type: 'number',
      defaultValue: 5, // Max 5 verification attempts
      admin: {
        hidden: true,
      },
    },
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: false,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
      required: false,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'userAgent',
      type: 'text',
      required: false,
      admin: {
        hidden: true,
      },
    },
  ],
}


