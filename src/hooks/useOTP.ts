'use client'

import { useState, useCallback } from 'react'
import { httpRequest } from '@/lib/http-client'
import type { User } from '@/payload-types'

interface SendOTPResponse {
  success: boolean
  message?: string
  error?: string
  expiresIn?: number
  canResendAt?: string
}

interface VerifyOTPResponse {
  success: boolean
  user?: User
  token?: string
  exp?: number
  error?: string
  message?: string
  remainingAttempts?: number
  needsProfileCompletion?: boolean
  isNewUser?: boolean
}

export function useOTP() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendOTP = useCallback(async (
    contactNumber: string,
    _purpose?: 'login' | 'signup' | 'verification' | 'password_reset' // Deprecated - always uses 'login'
  ): Promise<SendOTPResponse> => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await httpRequest<SendOTPResponse>({
        method: 'POST',
        path: '/api/users/send-otp',
        body: {
          contactNumber,
          // Purpose is always 'login' in unified flow
        },
      })

      if (response.error) {
        setError(response.error)
        return { success: false, error: response.error, message: response.message }
      }

      return { ...response, success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const verifyOTP = useCallback(async (
    contactNumber: string,
    otp: string,
    _purpose?: 'login' | 'signup' | 'verification' | 'password_reset', // Deprecated - always uses 'login'
    firstName?: string,
    lastName?: string
  ): Promise<VerifyOTPResponse> => {
    setIsLoading(true)
    setError(null)
    
    // Ensure OTP is a clean 6-digit string
    const cleanOTP = String(otp).replace(/\D/g, '').slice(0, 6)
    
    console.log('[useOTP] Sending verify request:', {
      contactNumber,
      originalOTP: otp,
      cleanOTP,
    })
    
    try {
      const response = await httpRequest<VerifyOTPResponse>({
        method: 'POST',
        path: '/api/users/verify-otp',
        body: {
          contactNumber,
          otp: cleanOTP,
          // Purpose is always 'login' in unified flow
          firstName,
          lastName,
        },
      })

      if (response.error) {
        setError(response.error)
        return {
          success: false,
          error: response.error,
          message: response.message,
          remainingAttempts: response.remainingAttempts,
        }
      }

      return { ...response, success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify OTP'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const resendOTP = useCallback(async (
    contactNumber: string,
    _purpose?: 'login' | 'signup' | 'verification' | 'password_reset' // Deprecated - always uses 'login'
  ): Promise<SendOTPResponse> => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await httpRequest<SendOTPResponse>({
        method: 'POST',
        path: '/api/users/resend-otp',
        body: {
          contactNumber,
          // Purpose is always 'login' in unified flow
        },
      })

      if (response.error) {
        setError(response.error)
        return { success: false, error: response.error, message: response.message }
      }

      return { ...response, success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend OTP'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    sendOTP,
    verifyOTP,
    resendOTP,
    isLoading,
    error,
  }
}

