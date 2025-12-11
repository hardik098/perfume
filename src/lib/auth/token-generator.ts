/**
 * JWT Token Generator for OTP-based Authentication
 * 
 * Since we're using OTP instead of password, we manually generate JWT tokens
 * using Payload's secret. This ensures tokens are compatible with Payload's
 * authentication system.
 */

import type { User } from '@/payload-types'
import jwt from 'jsonwebtoken'
import configPromise from '@payload-config'

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 14 // 14 days

export interface TokenPayload {
  id: string
  collection: 'users'
  contactNumber: string
}

/**
 * Generate JWT token for user (OTP-based login)
 * 
 * This manually creates a JWT token compatible with Payload's auth system
 * without requiring password verification.
 * 
 * Uses the same pattern as `src/app/api/users/reset-password/route.ts`
 * to ensure token compatibility.
 */
export async function generateUserToken(user: User): Promise<{ token: string; exp: number }> {
  const config = await configPromise
  
  // Get Payload secret
  const secret = config.secret || process.env.PAYLOAD_SECRET
  if (!secret) {
    throw new Error('PAYLOAD_SECRET is required for token generation')
  }

  // Calculate expiration (14 days)
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS

  // Create token payload matching Payload's format
  // OTP-based auth: { id, collection, contactNumber, exp }
  const tokenPayload = {
    id: user.id,
    collection: 'users',
    contactNumber: user.contactNumber, // Use contactNumber as primary identifier
    exp, // Include exp in payload (jwt.sign will also add it automatically)
  }

  // Generate token using Payload's secret
  const token = jwt.sign(tokenPayload, secret)

  return { token, exp }
}

