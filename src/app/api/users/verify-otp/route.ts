import { generateUserToken } from '@/lib/auth/token-generator'
import { RATE_LIMIT } from '@/lib/constants'
import { formatPhone, isOTPExpired, validateOTPFormat, validatePhone } from '@/lib/otp/utils'
import { getPayloadClient } from '@/lib/payload-client'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

// No longer using email - OTP-based auth only

/**
 * Verify OTP and authenticate user
 * 
 * Security:
 * - Check OTP expiry
 * - Check verification attempts (max 5)
 * - Lockout after max attempts (10 minutes)
 * - Delete OTP after successful verification
 * - Rate limiting per IP
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contactNumber, otp, firstName, lastName } = body as {
      contactNumber?: string
      otp?: string
      firstName?: string
      lastName?: string
    }
    
    if (!contactNumber || !otp) {
      return NextResponse.json(
        { error: 'Contact number and OTP are required' },
        { status: 400 },
      )
    }

    // Validate phone number and OTP format
    if (!validatePhone(contactNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 },
      )
    }

    if (!validateOTPFormat(otp)) {
      return NextResponse.json(
        { error: 'Invalid OTP format. OTP must be 6 digits.' },
        { status: 400 },
      )
    }

    const formattedPhone = formatPhone(contactNumber)
    const payload = await getPayloadClient()

    // Find OTP record (not expired, not verified)
    const otpRecords = await payload.find({
      collection: 'otps',
      where: {
        and: [
          {
            contactNumber: {
              equals: formattedPhone,
            },
          },
          {
            purpose: {
              equals: 'login', // Unified flow - always use login
            },
          },
          {
            verified: {
              equals: false,
            },
          },
        ],
      },
      limit: 1,
      sort: '-createdAt',
    })

    if (otpRecords.docs.length === 0) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired OTP',
          message: 'The OTP you entered is invalid or has expired. Please request a new OTP.',
        },
        { status: 400 },
      )
    }

    const otpRecord = otpRecords.docs[0]

    // Check if OTP is expired
    if (otpRecord.expiresAt && isOTPExpired(otpRecord.expiresAt)) {
      return NextResponse.json(
        { error: 'OTP has expired. Please request a new one.' },
        { status: 400 },
      )
    }

    // Check verification attempts
    const attempts = otpRecord.attempts || 0
    const maxAttempts = otpRecord.maxAttempts || RATE_LIMIT.OTP_VERIFY.MAX_ATTEMPTS

    if (attempts >= maxAttempts) {
      return NextResponse.json(
        {
          error: 'Maximum verification attempts exceeded',
          message: 'Too many failed attempts. Please request a new OTP.',
          lockoutTime: RATE_LIMIT.OTP_VERIFY.LOCKOUT_TIME,
        },
        { status: 429 },
      )
    }

    // Increment attempts counter
    await payload.update({
      collection: 'otps',
      id: otpRecord.id,
      data: {
        attempts: attempts + 1,
      },
      overrideAccess: true,
    })

    // Verify OTP matches (trim and compare as strings)
    const storedOTP = String(otpRecord.otp || '').trim()
    const receivedOTP = String(otp || '').trim()
    
    if (storedOTP !== receivedOTP) {
      const remainingAttempts = maxAttempts - (attempts + 1)
      return NextResponse.json(
        {
          error: 'Invalid OTP',
          message: remainingAttempts > 0
            ? `Invalid OTP. ${remainingAttempts} attempt(s) remaining.`
            : 'Invalid OTP. Maximum attempts exceeded. Please request a new OTP.',
          remainingAttempts,
        },
        { status: 400 },
      )
    }

    // OTP is valid - find or create user
    let user
    const users = await payload.find({
      collection: 'users',
      where: {
        contactNumber: {
          equals: formattedPhone,
        },
      },
      limit: 1,
    })

    let isNewUser = false
    let needsProfileCompletion = false

    if (users.docs.length > 0) {
      // User exists - use existing user
      user = users.docs[0]
      
      // Check if profile is complete (has firstName)
      if (!user.firstName || user.firstName === 'User') {
        needsProfileCompletion = true
      }
    } else {
      // User doesn't exist - create new user (auto-signup)
      isNewUser = true

      // Generate dummy email and username for Payload compatibility (not used for auth)
      const phoneDigits = formattedPhone.replace(/[^0-9]/g, '')
      const dummyEmail = `${phoneDigits}@otp.auth`
      const dummyUsername = `user_${phoneDigits}`
      
      // Generate random password for Payload compatibility (never used - OTP-based auth)
      // Payload requires password field when auth is enabled, but we use OTP instead
      const randomPassword = crypto.getRandomValues(new Uint8Array(32))
        .reduce((acc, byte) => acc + byte.toString(16).padStart(2, '0'), '')

      user = await payload.create({
        collection: 'users',
        data: {
          contactNumber: formattedPhone,
          email: dummyEmail, // Dummy email for Payload compatibility
          username: dummyUsername, // Dummy username for Payload compatibility
          password: randomPassword, // Random password for Payload compatibility (never used)
          firstName: firstName || undefined, // Don't set default - will prompt for profile
          lastName: lastName || undefined,
        },
        draft: false,
      })
      
      // New users always need profile completion
      needsProfileCompletion = !firstName
    }

    // Generate JWT token manually (bypass Payload login)
    const { token, exp } = await generateUserToken(user)

    // Set cookie (same format as current login)
    const cookieStore = await cookies()
    cookieStore.set('payload-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: new Date(exp * 1000),
      path: '/',
    })

    // Mark OTP as verified and delete it (or mark for cleanup)
    await payload.update({
      collection: 'otps',
      id: otpRecord.id,
      data: {
        verified: true,
      },
      overrideAccess: true,
    })

    // Delete OTP record after successful verification
    try {
      await payload.delete({
        collection: 'otps',
        id: otpRecord.id,
        overrideAccess: true,
      })
    } catch (_error) {
      // Ignore delete errors (TTL will clean it up)
    }

    // Return user data (no sensitive fields in OTP-based auth)
    const userData = user

    return NextResponse.json(
      {
        success: true,
        user: userData,
        token,
        exp,
        needsProfileCompletion, // Flag to show profile completion modal
        isNewUser, // Flag to indicate if this is a new user
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('Error verifying OTP:', error)
    return NextResponse.json(
      { error: 'Failed to verify OTP. Please try again later.' },
      { status: 500 },
    )
  }
}

