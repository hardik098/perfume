'use client'

import { useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useOTP } from '@/hooks/useOTP'
import { OTPInput } from './OTPInput'
import { FormItem } from '@/components/forms/FormItem'
import { FormError } from '@/components/forms/FormError'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/Auth'
import { formatPhone, validatePhone } from '@/lib/otp/utils'

interface SignupWithOTPProps {
  onSuccess?: () => void
}

type FormData = {
  firstName: string
  lastName?: string
  contactNumber: string
}

/**
 * Signup form with OTP flow
 * 
 * Flow:
 * 1. User enters phone number + name
 * 2. Click "Send OTP"
 * 3. Show OTP input field
 * 4. User enters OTP
 * 5. Auto-verify on complete
 * 6. Create account + login
 * 7. Redirect on success
 */
export function SignupWithOTP({ onSuccess }: SignupWithOTPProps) {
  const { setUser } = useAuth()
  const { sendOTP, verifyOTP, resendOTP, isLoading } = useOTP()
  const [step, setStep] = useState<'details' | 'otp'>('details')
  const [formData, setFormData] = useState<{ firstName: string; lastName?: string; contactNumber: string } | null>(null)
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState<string | null>(null)
  const [canResendAt, setCanResendAt] = useState<Date | null>(null)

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
        setFormData({
          firstName: data.firstName,
          lastName: data.lastName,
          contactNumber: formattedPhone,
        })

        const result = await sendOTP(formattedPhone, 'signup')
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

      if (!formData) {
        setOtpError('Form data missing. Please start over.')
        return
      }

      setOtpError(null)
      try {
        const result = await verifyOTP(
          formData.contactNumber,
          otpValue,
          'signup',
          formData.firstName,
          formData.lastName
        )
        if (result.success && result.user) {
          setUser(result.user)
          toast.success('Account created successfully!')
          onSuccess?.()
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
    [formData, verifyOTP, setUser, onSuccess]
  )

  const handleResendOTP = useCallback(async () => {
    if (!formData) return

    if (canResendAt && new Date() < canResendAt) {
      const remaining = Math.ceil((canResendAt.getTime() - Date.now()) / 1000)
      toast.error(`Please wait ${remaining} seconds before resending`)
      return
    }

    try {
      const result = await resendOTP(formData.contactNumber, 'signup')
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
  }, [formData, resendOTP, canResendAt])

  if (step === 'otp') {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Enter OTP</h3>
          <p className="text-sm text-muted-foreground">
            We&apos;ve sent a 6-digit OTP to {formData?.contactNumber}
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
              setStep('details')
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
    )
  }

  return (
    <form onSubmit={handleSubmit(handleSendOTP)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <FormItem>
          <Label htmlFor="signup-firstname">First Name</Label>
          <Input
            id="signup-firstname"
            type="text"
            autoComplete="given-name"
            {...register('firstName', {
              required: 'First name is required',
            })}
          />
          {errors.firstName && <FormError message={errors.firstName.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="signup-lastname">Last Name</Label>
          <Input
            id="signup-lastname"
            type="text"
            autoComplete="family-name"
            {...register('lastName')}
          />
          {errors.lastName && <FormError message={errors.lastName.message} />}
        </FormItem>
      </div>

      <FormItem>
        <Label htmlFor="signup-phone">Mobile Number</Label>
        <Input
          id="signup-phone"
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

      <p className="text-muted-foreground text-xs text-center">
        By creating an account, you agree to our Terms of Service and Privacy Policy
      </p>
    </form>
  )
}

