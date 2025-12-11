'use client'

import { useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useOTP } from '@/hooks/useOTP'
import { OTPInput } from './OTPInput'
import { ProfileCompletionModal } from './ProfileCompletionModal'
import { FormItem } from '@/components/forms/FormItem'
import { FormError } from '@/components/forms/FormError'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/Auth'
import { formatPhone, validatePhone } from '@/lib/otp/utils'

interface LoginWithOTPProps {
  onSuccess?: () => void
}

type FormData = {
  contactNumber: string
}

/**
 * Login form with OTP flow
 * 
 * Flow:
 * 1. User enters phone number
 * 2. Click "Send OTP"
 * 3. Show OTP input field
 * 4. User enters OTP
 * 5. Auto-verify on complete
 * 6. Show loading state
 * 7. Redirect on success
 */
export function LoginWithOTP({ onSuccess }: LoginWithOTPProps) {
  const { setUser } = useAuth()
  const { sendOTP, verifyOTP, resendOTP, isLoading } = useOTP()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [contactNumber, setContactNumber] = useState('')
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState<string | null>(null)
  const [canResendAt, setCanResendAt] = useState<Date | null>(null)
  const [showProfileModal, setShowProfileModal] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const handleSendOTP = useCallback(
    async (data: FormData) => {
      try {
        const phone = data.contactNumber.trim()
        if (!validatePhone(phone)) {
          toast.error('Invalid phone number format')
          return
        }

        const formattedPhone = formatPhone(phone)
        setContactNumber(formattedPhone)

        const result = await sendOTP(formattedPhone)
        if (result.success) {
          setStep('otp')
          if (result.canResendAt) {
            setCanResendAt(new Date(result.canResendAt))
          }
          toast.success('OTP sent to your mobile number')
        } else {
          toast.error(result.error || 'Failed to send OTP')
        }
      } catch (_err) {
        toast.error('Failed to send OTP. Please try again.')
      }
    },
    [sendOTP]
  )

  const handleVerifyOTP = useCallback(
    async (otpValue: string) => {
      if (!otpValue || otpValue.length !== 6) {
        setOtpError('Please enter a valid 6-digit OTP')
        return
      }

      // Debug logging
      console.log('[Frontend] Verifying OTP:', {
        contactNumber,
        otpValue,
        otpLength: otpValue.length,
        otpType: typeof otpValue,
      })

      setOtpError(null)
      try {
        const result = await verifyOTP(contactNumber, otpValue)
        if (result.success && result.user) {
          setUser(result.user)
          
          // Check if profile completion is needed
          if (result.needsProfileCompletion) {
            setShowProfileModal(true)
            toast.success('OTP verified! Please complete your profile.')
          } else {
            toast.success('Login successful!')
            onSuccess?.()
          }
        } else {
          setOtpError(result.error || result.message || 'Invalid OTP')
          if (result.remainingAttempts !== undefined) {
            toast.error(`${result.remainingAttempts} attempt(s) remaining`)
          }
        }
      } catch (_err) {
        setOtpError('Failed to verify OTP. Please try again.')
      }
    },
    [contactNumber, verifyOTP, setUser, onSuccess]
  )

  const handleResendOTP = useCallback(async () => {
    if (canResendAt && new Date() < canResendAt) {
      const remaining = Math.ceil((canResendAt.getTime() - Date.now()) / 1000)
      toast.error(`Please wait ${remaining} seconds before resending`)
      return
    }

    try {
      const result = await resendOTP(contactNumber)
      if (result.success) {
        setOtp('')
        setOtpError(null)
        if (result.canResendAt) {
          setCanResendAt(new Date(result.canResendAt))
        }
        toast.success('OTP resent successfully')
      } else {
        toast.error(result.error || 'Failed to resend OTP')
      }
      } catch (_err) {
        toast.error('Failed to resend OTP. Please try again.')
      }
  }, [contactNumber, resendOTP, canResendAt])

  if (step === 'otp') {
    return (
      <>
        <ProfileCompletionModal
          isOpen={showProfileModal}
          onComplete={() => {
            setShowProfileModal(false)
            onSuccess?.()
          }}
        />
        <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Enter OTP</h3>
          <p className="text-sm text-muted-foreground">
            We&apos;ve sent a 6-digit OTP to {contactNumber}
          </p>
        </div>

        <OTPInput
          value={otp}
          onChange={setOtp}
          onComplete={handleVerifyOTP}
          disabled={isLoading}
          error={otpError || undefined}
        />

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => {
              setStep('phone')
              setOtp('')
              setOtpError(null)
            }}
            className="text-primary hover:underline"
          >
            Change number
          </button>
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={isLoading || !!(canResendAt && new Date() < canResendAt)}
            className="text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {canResendAt && new Date() < canResendAt
              ? `Resend in ${Math.ceil((canResendAt.getTime() - Date.now()) / 1000)}s`
              : 'Resend OTP'}
          </button>
        </div>

        {isLoading && (
          <p className="text-sm text-center text-muted-foreground">Verifying OTP...</p>
        )}
      </div>
      </>
    )
  }

  return (
    <>
      <ProfileCompletionModal
        isOpen={showProfileModal}
        onComplete={() => {
          setShowProfileModal(false)
          onSuccess?.()
        }}
      />
      <form onSubmit={handleSubmit(handleSendOTP)} className="space-y-4">
        <FormItem>
          <Label htmlFor="login-phone">Mobile Number</Label>
          <Input
            id="login-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1234567890"
            {...register('contactNumber', {
              required: 'Mobile number is required',
              pattern: {
                value: /^\+?[1-9]\d{1,14}$/,
                message: 'Invalid mobile number format',
              },
            })}
          />
          {errors.contactNumber && <FormError message={errors.contactNumber.message} />}
        </FormItem>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting || isLoading ? 'Sending OTP...' : 'Send OTP'}
        </Button>
      </form>
    </>
  )
}

