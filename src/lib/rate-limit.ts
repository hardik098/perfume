import { RATE_LIMIT } from '@/lib/constants'

/**
 * Simple in-memory rate limiting utility
 * 
 * For production, consider using Redis or a dedicated rate limiting service
 * 
 * @example
 * ```ts
 * const limiter = createRateLimiter({ interval: RATE_LIMIT.AUTH.INTERVAL, maxAttempts: RATE_LIMIT.AUTH.MAX_ATTEMPTS })
 * const { success } = await limiter.check(ipAddress)
 * if (!success) {
 *   return new Response('Too many requests', { status: 429 })
 * }
 * ```
 */

interface RateLimitOptions {
  interval: number // Time window in milliseconds
  maxAttempts: number // Maximum attempts within interval
}

interface RateLimitRecord {
  count: number
  resetTime: number
}

const store = new Map<string, RateLimitRecord>()

/**
 * Create a rate limiter
 */
export function createRateLimiter(options: RateLimitOptions) {
  const { interval, maxAttempts } = options

  return {
    /**
     * Check if the identifier has exceeded rate limit
     */
    check: async (identifier: string): Promise<{ success: boolean; remaining: number; resetTime: number }> => {
      const now = Date.now()
      const record = store.get(identifier)

      // No record or expired - create new
      if (!record || record.resetTime < now) {
        const newRecord: RateLimitRecord = {
          count: 1,
          resetTime: now + interval,
        }
        store.set(identifier, newRecord)
        
        return {
          success: true,
          remaining: maxAttempts - 1,
          resetTime: newRecord.resetTime,
        }
      }

      // Record exists and not expired
      if (record.count >= maxAttempts) {
        return {
          success: false,
          remaining: 0,
          resetTime: record.resetTime,
        }
      }

      // Increment count
      record.count += 1
      store.set(identifier, record)

      return {
        success: true,
        remaining: maxAttempts - record.count,
        resetTime: record.resetTime,
      }
    },

    /**
     * Reset rate limit for an identifier
     */
    reset: async (identifier: string): Promise<void> => {
      store.delete(identifier)
    },
  }
}

/**
 * Predefined rate limiters for common use cases
 */
export const rateLimiters = {
  // Auth endpoints: 5 attempts per 15 minutes
  auth: createRateLimiter({
    interval: RATE_LIMIT.AUTH.INTERVAL,
    maxAttempts: RATE_LIMIT.AUTH.MAX_ATTEMPTS,
  }),

  // Password reset: 3 attempts per hour
  passwordReset: createRateLimiter({
    interval: RATE_LIMIT.PASSWORD_RESET.INTERVAL,
    maxAttempts: RATE_LIMIT.PASSWORD_RESET.MAX_ATTEMPTS,
  }),

  // API calls: 100 requests per minute
  api: createRateLimiter({
    interval: RATE_LIMIT.API.INTERVAL,
    maxAttempts: RATE_LIMIT.API.MAX_ATTEMPTS,
  }),

  // OTP send: 3 requests per 15 minutes per phone number
  otpSend: createRateLimiter({
    interval: RATE_LIMIT.OTP_SEND.INTERVAL,
    maxAttempts: RATE_LIMIT.OTP_SEND.MAX_ATTEMPTS,
  }),

  // OTP resend: 3 resends per hour per phone number
  otpResend: createRateLimiter({
    interval: RATE_LIMIT.OTP_RESEND.INTERVAL,
    maxAttempts: RATE_LIMIT.OTP_RESEND.MAX_ATTEMPTS,
  }),
}

/**
 * Get client identifier from request
 * Uses IP address, with fallback to user agent
 */
export function getClientIdentifier(request: Request): string {
  // Try to get real IP from headers (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0] || realIp || 'unknown'
  
  // Fallback to user agent if IP not available
  if (ip === 'unknown') {
    return `ua:${request.headers.get('user-agent') || 'unknown'}`
  }
  
  return `ip:${ip}`
}

