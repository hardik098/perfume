'use client'

import { SignupWithOTP } from './SignupWithOTP'

interface SignupFormModalProps {
  onSuccess?: () => void
}

/**
 * Modal-compatible signup form with OTP
 * 
 * Uses OTP-based authentication instead of password
 */
export function SignupFormModal({ onSuccess }: SignupFormModalProps) {
  return <SignupWithOTP onSuccess={onSuccess} />
}

