'use client'

import { useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '@/providers/Auth'
import { FormItem } from '@/components/forms/FormItem'
import { FormError } from '@/components/forms/FormError'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { httpRequest } from '@/lib/http-client'
import type { User } from '@/payload-types'

interface ProfileCompletionModalProps {
  isOpen: boolean
  onComplete: () => void
}

type FormData = {
  firstName: string
  lastName?: string
}

/**
 * Profile completion modal
 * Shown after OTP verification if user doesn't have profile details
 */
export function ProfileCompletionModal({ isOpen, onComplete }: ProfileCompletionModalProps) {
  const { setUser, user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>()

  const onSubmit = useCallback(
    async (data: FormData) => {
      if (!user?.id) {
        toast.error('User not found. Please try again.')
        return
      }

      setIsSubmitting(true)
      try {
        const response = await httpRequest<{ user?: User; message?: string; errors?: Array<{ message: string }> }>({
          method: 'POST',
          path: '/api/update-profile',
          body: {
            firstName: data.firstName,
            lastName: data.lastName || undefined,
          },
          credentials: 'include',
        })

        if (response.errors) {
          toast.error(response.errors[0].message || 'Failed to update profile')
          return
        }

        if (response.user) {
          setUser(response.user)
          toast.success('Profile updated successfully!')
          onComplete()
        } else {
          // Fallback: fetch updated user data
          const userResponse = await httpRequest<{ user?: User }>({
            method: 'GET',
            path: '/api/users/me',
            credentials: 'include',
          })

          if (userResponse.user) {
            setUser(userResponse.user)
            toast.success('Profile updated successfully!')
            onComplete()
          } else {
            toast.error('Failed to fetch updated profile')
          }
        }
      } catch (_err) {
        toast.error('Failed to update profile. Please try again.')
      } finally {
        setIsSubmitting(false)
      }
    },
    [user, setUser, onComplete]
  )

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            Please provide your details to complete your account setup.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <FormItem>
              <Label htmlFor="profile-firstname">First Name *</Label>
              <Input
                id="profile-firstname"
                type="text"
                autoComplete="given-name"
                {...register('firstName', {
                  required: 'First name is required',
                  minLength: {
                    value: 2,
                    message: 'First name must be at least 2 characters',
                  },
                })}
              />
              {errors.firstName && <FormError message={errors.firstName.message} />}
            </FormItem>

            <FormItem>
              <Label htmlFor="profile-lastname">Last Name</Label>
              <Input
                id="profile-lastname"
                type="text"
                autoComplete="family-name"
                {...register('lastName')}
              />
              {errors.lastName && <FormError message={errors.lastName.message} />}
            </FormItem>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Complete Profile'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

