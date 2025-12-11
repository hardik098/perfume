import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

// Increase timeout for this route
export const maxDuration = 30 // 30 seconds
export const dynamic = 'force-dynamic'

/**
 * Get authenticated customer information
 * Returns current logged-in customer data
 * 
 * This endpoint:
 * - Extracts JWT token from cookies or Authorization header
 * - Verifies the token
 * - Returns customer data (excluding sensitive fields)
 * - Returns 401 if not authenticated
 */
export async function GET() {
  try {
    const headersList = await headers()
    
    // Get customer from JWT token using our utility
    const customer = await getCustomerFromRequest(headersList)

    if (!customer) {
      return NextResponse.json(
        { errors: [{ message: 'Unauthorized' }] },
        { status: 401 }
      )
    }

    // Return customer data (no sensitive fields in OTP-based auth)
    const safeCustomer = customer

    // Return customer data in the format expected by frontend
    return NextResponse.json({
      user: safeCustomer,
    })
  } catch (error) {
    console.error('Get me error:', error)
    
    // If it's an authentication error, return 401
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json(
        { errors: [{ message: 'Unauthorized' }] },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      { errors: [{ message: 'An error occurred' }] },
      { status: 500 }
    )
  }
}

