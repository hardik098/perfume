import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, contactNumber, birthdate, gender } = await request.json()
    
    if (!firstName) {
      return NextResponse.json(
        { message: 'First name is required' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    
    // Get current customer
    const customer = await getCustomerFromRequest(headersList)
    
    if (!customer) {
      return NextResponse.json(
        { message: 'Customer not authenticated' },
        { status: 401 }
      )
    }

    // Update customer profile
    const updatedUser = await payload.update({
      collection: 'users',
      id: customer.id,
      data: {
        firstName,
        lastName: lastName || undefined,
        contactNumber: contactNumber || undefined,
        birthdate: birthdate ? new Date(birthdate).toISOString() : undefined,
        gender: gender || undefined,
      },
    })

    // Return user data (no sensitive fields in OTP-based auth)
    const userData = updatedUser

    return NextResponse.json(
      { 
        message: 'Profile updated successfully',
        user: userData,
      },
      { status: 200 }
    )
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json(
      { message: 'An error occurred while updating profile' },
      { status: 500 }
    )
  }
}
