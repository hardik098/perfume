'use client'

import { useCreateUser } from '@/lib/mutations'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export interface SignupFormData {
  firstName: string
  lastName: string
  contactNumber: string
}

export interface UseSignupFormOptions {
  onSuccess?: () => void
  showToast?: boolean
}

/**
 * Shared hook for signup form logic
 * Used by both CreateAccountForm and SignupFormModal
 */
export function useSignupForm(options: UseSignupFormOptions = {}) {
  const { onSuccess, showToast = false } = options
  const searchParams = useSearchParams()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>()

  const { mutate: createUser, isPending } = useCreateUser({
    onSuccess: async () => {
      // Auto-login after successful registration
      const redirect = searchParams.get('redirect')

      try {
        // OTP-based auth - login is handled via verifyOTP
        // This function is deprecated but kept for backward compatibility
        // Since we're using OTP, we don't need to login here
        if (showToast) {
          toast.success('Account created successfully!')
        }

        // Handle redirect
        const redirectPath = redirect
        if (redirectPath && typeof redirectPath === 'string') {
          router.push(redirectPath)
        } else if (onSuccess) {
          onSuccess()
        } else {
          router.push(`/account?success=${encodeURIComponent('Account created successfully')}`)
        }
      } catch (_err) {
        setError('Account created but failed to login. Please try logging in.')
      }
    },
    onError: (err: Error) => {
      setError(err.message || 'There was an error creating your account.')
    },
  })

  const onSubmit = useCallback(
    (data: SignupFormData) => {
      setError(null)

      createUser({
        data: {
          contactNumber: data.contactNumber,
          firstName: data.firstName,
          lastName: data.lastName,
        } as never,
      })
    },
    [createUser]
  )

  return {
    register,
    handleSubmit,
    watch,
    errors,
    isSubmitting: isSubmitting || isPending,
    error,
    onSubmit,
  }
}

