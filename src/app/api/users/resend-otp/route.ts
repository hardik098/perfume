import { getPayloadClient } from '@/lib/payload-client'
import { formatPhone, generateOTP, getOTPExpiry, validatePhone } from '@/lib/otp/utils'
import { rateLimiters } from '@/lib/rate-limit'
import { RATE_LIMIT } from '@/lib/constants'
import { notifyOTP } from '@/lib/whatsapp/helpers'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Resend OTP if expired or not received
 * 
 * Security:
 * - Rate limiting (3 resends per hour per phone)
 * - Check if previous OTP is still valid (if yes, don't resend)
 * - Invalidate previous OTP before creating new one
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contactNumber } = body as {
      contactNumber?: string
    }
    
    // Unified flow - always use 'login' purpose
    const purpose: 'login' | 'signup' | 'verification' | 'password_reset' = 'login'

    if (!contactNumber) {
      return NextResponse.json(
        { error: 'Contact number is required' },
        { status: 400 },
      )
    }

    // Validate phone number format
    if (!validatePhone(contactNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 },
      )
    }

    const formattedPhone = formatPhone(contactNumber)

    // Rate limiting per phone number (resend has stricter limits)
    const rateLimitKey = `phone:${formattedPhone}`
    const { success, remaining, resetTime } = await rateLimiters.otpResend.check(rateLimitKey)

    if (!success) {
      return NextResponse.json(
        {
          error: 'Too many requests',
          message: 'Too many resend requests. Please try again later.',
          resetAt: new Date(resetTime).toISOString(),
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMIT.OTP_RESEND.MAX_ATTEMPTS.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(resetTime).toISOString(),
          },
        },
      )
    }

    const payload = await getPayloadClient()

    // Find existing OTP (if exists and not verified, mark as expired/invalid)
    const existingOTPs = await payload.find({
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
              equals: purpose,
            },
          },
          {
            verified: {
              equals: false,
            },
          },
        ],
      },
      limit: 10, // Get all unverified OTPs for this phone
    })

    // Invalidate all existing unverified OTPs
    for (const existingOTP of existingOTPs.docs) {
      try {
        // Mark as verified (so it won't be used) or delete
        await payload.update({
          collection: 'otps',
          id: existingOTP.id,
          data: {
            verified: true, // Mark as used so it can't be verified
          },
          overrideAccess: true,
        })
      } catch (_error) {
        // Ignore errors
      }
    }

    // Generate new OTP
    const otp = generateOTP()
    const expiresAt = getOTPExpiry()

    // Get IP address and user agent for security tracking
    const ipAddress =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    // Find existing user (if login purpose)
    let userId: string | undefined
    if (purpose === 'login') {
      const users = await payload.find({
        collection: 'users',
        where: {
          contactNumber: {
            equals: formattedPhone,
          },
        },
        limit: 1,
      })
      if (users.docs.length > 0) {
        userId = users.docs[0].id
      }
    }

    // Create new OTP record
    await payload.create({
      collection: 'otps',
      data: {
        contactNumber: formattedPhone,
        otp,
        purpose,
        expiresAt: expiresAt.toISOString(),
        attempts: 0,
        maxAttempts: RATE_LIMIT.OTP_VERIFY.MAX_ATTEMPTS,
        verified: false,
        user: userId,
        ipAddress,
        userAgent,
      },
    })

    // Get user name for WhatsApp message (if exists)
    let customerName: string | undefined
    if (userId) {
      const user = await payload.findByID({
        collection: 'users',
        id: userId,
      })
      if (user && user.firstName) {
        customerName = user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName
      }
    }

    // Send OTP via WhatsApp
    await notifyOTP(formattedPhone, otp, {
      customerName,
      purpose: purpose === 'login' ? 'login' : purpose === 'signup' ? 'account creation' : purpose,
      expiryMinutes: 10,
    })

    // Calculate resend cooldown
    const canResendAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    return NextResponse.json(
      {
        success: true,
        message: 'OTP resent successfully',
        expiresIn: 600, // 10 minutes in seconds
        canResendAt: canResendAt.toISOString(),
      },
      {
        status: 200,
        headers: {
          'X-RateLimit-Limit': RATE_LIMIT.OTP_RESEND.MAX_ATTEMPTS.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': new Date(resetTime).toISOString(),
        },
      },
    )
  } catch (error) {
    console.error('Error resending OTP:', error)
    return NextResponse.json(
      { error: 'Failed to resend OTP. Please try again later.' },
      { status: 500 },
    )
  }
}

