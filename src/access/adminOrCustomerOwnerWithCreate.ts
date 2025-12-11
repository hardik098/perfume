import { authenticateFromHeaders } from '@/lib/auth/jwt-utils'
import type { Access } from 'payload'

/**
 * Access control for ecommerce collections that allows customer creation
 * Similar to adminOrCustomerOwner but allows authenticated customers to create
 */
export const adminOrCustomerOwnerWithCreate: Access = async ({ req: { user }, req }) => {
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

/**
 * Create access that allows authenticated customers
 * This access control works with OTP-based authentication (manual JWT tokens)
 */
export const customerOrAdminCreateAccess: Access = async ({ req: { user }, req }) => {
  // Check if user is authenticated as admin
  if (user && 'collection' in user && user.collection === 'admins') {
    return true
  }

  // Check if user is authenticated as user
  if (user?.id && 'collection' in user && user.collection === 'users') {
    return true
  }

  // Try to authenticate using JWT token (for OTP-based auth)
  // This is necessary because Payload doesn't automatically set req.user
  // when using manual JWT token generation
  const decoded = authenticateFromHeaders(req.headers)
  
  if (!decoded) {
    return false
  }

  // Allow access if token is valid and from users or admins collection
  if (decoded.collection === 'users' || decoded.collection === 'admins') {
    // Try to set req.user for downstream hooks/operations
    // Note: This might not work in all Payload versions, but access control will still work
    if (!user && decoded.collection === 'users') {
      try {
        // Attempt to fetch user and set on req (may not persist, but access control returns true)
        const payload = req.payload
        if (payload) {
          const userDoc = await payload.findByID({
            collection: 'users',
            id: decoded.id,
          })
          if (userDoc) {
            // Try to set req.user (may not work in all Payload versions)
            ;(req as { user?: unknown }).user = {
              ...userDoc,
              collection: 'users',
            }
          }
        }
      } catch (_error) {
        // If setting req.user fails, that's okay - access control still returns true
      }
    }
    return true
  }

  return false
}










