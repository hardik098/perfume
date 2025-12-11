import { RATE_LIMIT } from '@/lib/constants'
import { getClientIdentifier, rateLimiters } from '@/lib/rate-limit'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Middleware for rate limiting authentication endpoints
 * 
 * Protects against brute force attacks
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rate limit auth endpoints
  if (
    pathname.includes('/api/users/login') ||
    pathname.includes('/api/users/create')
  ) {
    const identifier = getClientIdentifier(request)
    const { success, remaining, resetTime } = await rateLimiters.auth.check(identifier)

    if (!success) {
      const resetDate = new Date(resetTime)
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests',
          message: 'Too many login attempts. Please try again later.',
          resetAt: resetDate.toISOString(),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': RATE_LIMIT.AUTH.MAX_ATTEMPTS.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetDate.toISOString(),
          },
        }
      )
    }

    // Add rate limit headers to response
    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT.AUTH.MAX_ATTEMPTS.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(resetTime).toISOString())
    
    return response
  }

  // Rate limit password reset endpoint
  if (
    pathname.includes('/api/users/forgot-password') ||
    pathname.includes('/api/users/reset-password')
  ) {
    const identifier = getClientIdentifier(request)
    const { success, remaining, resetTime } = await rateLimiters.passwordReset.check(identifier)

    if (!success) {
      const resetDate = new Date(resetTime)
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests',
          message: 'Too many password reset attempts. Please try again later.',
          resetAt: resetDate.toISOString(),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': RATE_LIMIT.PASSWORD_RESET.MAX_ATTEMPTS.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetDate.toISOString(),
          },
        }
      )
    }

    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT.PASSWORD_RESET.MAX_ATTEMPTS.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(resetTime).toISOString())
    
    return response
  }

  // Rate limit OTP endpoints (IP-based, phone-based rate limiting is in endpoints)
  if (
    pathname.includes('/api/users/send-otp') ||
    pathname.includes('/api/users/verify-otp') ||
    pathname.includes('/api/users/resend-otp')
  ) {
    const identifier = getClientIdentifier(request)
    // Use general API rate limiter for IP-based protection
    const { success, remaining, resetTime } = await rateLimiters.api.check(identifier)

    if (!success) {
      const resetDate = new Date(resetTime)
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests',
          message: 'Too many requests. Please try again later.',
          resetAt: resetDate.toISOString(),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': RATE_LIMIT.API.MAX_ATTEMPTS.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetDate.toISOString(),
          },
        }
      )
    }

    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT.API.MAX_ATTEMPTS.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(resetTime).toISOString())
    
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/users/login',
    '/api/users/create',
    '/api/users/forgot-password',
    '/api/users/reset-password',
    '/api/users/send-otp',
    '/api/users/verify-otp',
    '/api/users/resend-otp',
  ],
}

