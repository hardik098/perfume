'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateUser } from '@/lib/mutations'
import { useAuth } from '@/providers/Auth'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  firstName: string
  lastName: string
}

export const AccountForm: React.FC = () => {
  const { user } = useAuth()

  const {
    formState: { errors, isLoading, isSubmitting, isDirty },
    handleSubmit,
    register,
    reset,
  } = useForm<FormData>()

  const router = useRouter()

  // Centralized mutation hook
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser({
    onSuccess: () => {
      // User data will be invalidated and refetched automatically
      reset({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
      })
      // Refetch user data (will happen automatically via query invalidation)
      // For immediate update, we can also manually update the context if needed
    },
  })

  const onSubmit = useCallback(
    (data: FormData) => {
      if (user) {
        // Use centralized mutation
        updateUser({
          id: user.id,
          data: {
            firstName: data.firstName,
            lastName: data.lastName,
          } as never,
        })
      }
    },
    [user, updateUser],
  )

  useEffect(() => {
    if (user === null) {
      router.push(
        `/login?error=${encodeURIComponent(
          'You must be logged in to view this page.',
        )}&redirect=${encodeURIComponent('/account')}`,
      )
    }

    // Once user is loaded, reset form to have default values
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
      })
    }
  }, [user, router, reset])

  return (
    <form className="max-w-xl" onSubmit={handleSubmit(onSubmit)}>
      <div className="prose dark:prose-invert mb-8">
        <p className="">
          {'Change your account details below.'}
        </p>
      </div>

      <div className="flex flex-col gap-8 mb-8">
        <FormItem>
          <Label htmlFor="firstName" className="mb-2">
            First Name
          </Label>
          <Input
            id="firstName"
            {...register('firstName', { required: 'Please provide your first name.' })}
            type="text"
          />
          {errors.firstName && <FormError message={errors.firstName.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="lastName" className="mb-2">
            Last Name
          </Label>
          <Input
            id="lastName"
            {...register('lastName', { required: 'Please provide your last name.' })}
            type="text"
          />
          {errors.lastName && <FormError message={errors.lastName.message} />}
        </FormItem>
      </div>

      <Button disabled={isLoading || isSubmitting || isUpdating || !isDirty} type="submit" variant="default">
        {isLoading || isSubmitting || isUpdating ? 'Processing' : 'Update Account'}
      </Button>
    </form>
  )
}
