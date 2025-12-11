'use client'

import { LoginWithOTP } from './LoginWithOTP'

interface LoginFormModalProps {
  onSuccess?: () => void
}

/**
 * Modal-compatible login form with OTP
 * 
 * Uses OTP-based authentication instead of password
 */
export function LoginFormModal({ onSuccess }: LoginFormModalProps) {
  return <LoginWithOTP onSuccess={onSuccess} />
}

