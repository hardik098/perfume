'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SignupFormData } from '@/hooks/useSignupForm'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'

interface SignupFormFieldsProps {
  register: UseFormRegister<SignupFormData>
  errors: FieldErrors<SignupFormData>
  fieldIdPrefix?: string
  className?: string
}

/**
 * Shared signup form fields component
 * Used by both CreateAccountForm and SignupFormModal
 * OTP-based auth - no password fields needed
 */
export function SignupFormFields({
  register,
  errors,
  fieldIdPrefix = '',
  className = '',
}: SignupFormFieldsProps) {
  const getId = (name: string) => (fieldIdPrefix ? `${fieldIdPrefix}-${name}` : name)

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <FormItem>
          <Label htmlFor={getId('firstname')} className="mb-2">
            First Name
          </Label>
          <Input
            id={getId('firstname')}
            type="text"
            autoComplete="given-name"
            {...register('firstName', {
              required: 'First name is required',
            })}
          />
          {errors.firstName && <FormError message={errors.firstName.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor={getId('lastname')} className="mb-2">
            Last Name
          </Label>
          <Input
            id={getId('lastname')}
            type="text"
            autoComplete="family-name"
            {...register('lastName', {
              required: 'Last name is required',
            })}
          />
          {errors.lastName && <FormError message={errors.lastName.message} />}
        </FormItem>
      </div>

      <FormItem>
        <Label htmlFor={getId('contactNumber')} className="mb-2">
          Mobile Number
        </Label>
        <Input
          id={getId('contactNumber')}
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
    </div>
  )
}

