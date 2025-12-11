import type { Access } from 'payload'
import { authenticateFromHeaders } from '@/lib/auth/jwt-utils'

/**
 * Access control for ecommerce collections (orders, addresses, etc.)
 * Allows admins full access and customers access to their own data
 */
export const adminOrCustomerOwner: Access = async ({ req: { user }, req }) => {
  // Check if user is already authenticated as admin
  if (user && 'collection' in user && user.collection === 'admins') {
    return true
  }

  // Check if user is already authenticated as user
  if (user?.id && 'collection' in user && user.collection === 'users') {
    return {
      customer: {
        equals: user.id,
      },
    }
  }

  // Try to authenticate using JWT token (for our custom login)
  const decoded = authenticateFromHeaders(req.headers)
  if (!decoded) {
    return false
  }

  // If it's a user token, return access filtered by user ID
  if (decoded.collection === 'users') {
    return {
      customer: {
        equals: decoded.id,
      },
    }
  }

  return false
}
