/**
 * Generate secure 6-digit OTP
 * Uses crypto.randomBytes for cryptographically secure random generation
 * 
 * TEMPORARY: Using static OTP "123456" for testing
 * TODO: Re-enable random OTP generation before production
 */
export function generateOTP(): string {
  // TEMPORARY: Static OTP for testing
  return '123456'
  
  // Generate random 6-digit number (100000 to 999999)
  // Use crypto.randomBytes for better compatibility
  // const randomBytes = crypto.getRandomValues(new Uint8Array(4))
  
  // Convert to unsigned 32-bit integer to avoid negative numbers
  // Use DataView to ensure unsigned interpretation
  // const buffer = randomBytes.buffer
  // const dataView = new DataView(buffer)
  // const randomNumber = dataView.getUint32(0, true) // little-endian, unsigned
  
  // Ensure it's 6 digits (100000 to 999999)
  // Modulo 900000 gives 0-899999, then add 100000 to get 100000-999999
  // const otp = (randomNumber % 900000) + 100000
  
  // Ensure it's exactly 6 digits as string
  // return otp.toString()
}

/**
 * Format phone number to international format
 * Ensures it starts with country code
 */
export function formatPhone(phone: string): string {
  // Remove all spaces, dashes, and parentheses
  let formatted = phone.replace(/[\s\-()]/g, '')

  // If doesn't start with +, assume it's Indian number and add +91
  if (!formatted.startsWith('+')) {
    // If starts with 0, remove it
    if (formatted.startsWith('0')) {
      formatted = formatted.substring(1)
    }
    // If doesn't start with country code, add +91 (India)
    if (!formatted.startsWith('91') && formatted.length === 10) {
      formatted = `91${formatted}`
    }
    formatted = `+${formatted}`
  }

  return formatted
}

/**
 * Validate phone number format
 */
export function validatePhone(phone: string): boolean {
  const formatted = formatPhone(phone)
  // Basic validation: should be + followed by 10-15 digits
  const phoneRegex = /^\+[1-9]\d{9,14}$/
  return phoneRegex.test(formatted)
}

/**
 * Check if OTP is expired
 */
export function isOTPExpired(expiresAt: Date | string): boolean {
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt
  return expiry.getTime() < Date.now()
}

/**
 * Calculate OTP expiry time (10 minutes from now)
 */
export function getOTPExpiry(): Date {
  return new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
}

/**
 * Validate OTP format (6 digits)
 */
export function validateOTPFormat(otp: string): boolean {
  return /^\d{6}$/.test(otp)
}

/**
 * Get remaining time until OTP expires (in seconds)
 */
export function getRemainingTime(expiresAt: Date | string): number {
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt
  const remaining = expiry.getTime() - Date.now()
  return Math.max(0, Math.floor(remaining / 1000))
}

