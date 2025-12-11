import { authenticateFromHeaders } from '@/lib/auth/jwt-utils'
import type { Access } from 'payload'

/**
 * Custom access control for customer-authenticated endpoints
 * Verifies JWT tokens from our custom login endpoint
 * Returns query filter to limit access to customer's own data
 */
export const customerAccess: Access = async ({ req }) => {
  // Check if user is already authenticated (admin or existing auth)
  if (req.user) {
    // If it's a user, allow access filtered by their ID
    if (req.user.collection === 'users') {
      return {
        user: {
          equals: req.user.id,
        },
      }
    }
    // If it's an admin, allow full access
    return true
  }

  // Try to authenticate using JWT token
  const decoded = authenticateFromHeaders(req.headers)
  if (!decoded || decoded.collection !== 'users') {
    return false
  }

  // Return access control query to filter by customer ID
  return {
    user: {
      equals: decoded.id,
    },
  }
}

/**
 * Customer create access - allows authenticated customers to create
 */
export const customerCreateAccess: Access = async ({ req }) => {
  // Check if user is already authenticated
  if (req.user) {
    return true
  }

  // Try to authenticate using JWT token
  const decoded = authenticateFromHeaders(req.headers)
  return decoded?.collection === 'users'
}


