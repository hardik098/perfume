'use client'
import React, { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { defaultCountries as supportedCountries } from '@payloadcms/plugin-ecommerce/client/react'
import { Address, Config } from '@/payload-types'
import { useCreateAddress, useUpdateAddress } from '@/lib/mutations'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Button } from '@/components/ui/button'
import { deepMergeSimple } from 'payload/shared'
import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'

type AddressFormValues = {
  title?: string | null
  firstName?: string | null
  lastName?: string | null
  company?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  phone?: string | null
}

type Props = {
  addressID?: Config['db']['defaultIDType']
  initialData?: Omit<Address, 'country' | 'id' | 'updatedAt' | 'createdAt'> & { country?: string }
  callback?: (data: Partial<Address>) => void
  /**
   * If true, the form will not submit to the API.
   */
  skipSubmission?: boolean
}

export const AddressForm: React.FC<Props> = ({
  addressID,
  initialData,
  callback,
  skipSubmission,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<AddressFormValues>({
    defaultValues: initialData,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createAddress: ecommerceCreateAddress, updateAddress: ecommerceUpdateAddress } = useAddresses()
  const { mutateAsync: createAddressAsync } = useCreateAddress()
  const { mutateAsync: updateAddressAsync } = useUpdateAddress()

  const onSubmit = useCallback(
    async (data: AddressFormValues) => {
      // Prevent multiple submissions
      if (isSubmitting) {
        return
      }

      setIsSubmitting(true)
      try {
        const newData = deepMergeSimple(initialData || {}, data)

        if (!skipSubmission) {
          if (addressID) {
            // Try ecommerce plugin first, fallback to custom hook
            if (ecommerceUpdateAddress) {
              await ecommerceUpdateAddress(addressID, newData)
            } else {
              await updateAddressAsync({ id: addressID, data: newData as never })
            }
          } else {
            // Try ecommerce plugin first, fallback to custom hook
            if (ecommerceCreateAddress) {
              await ecommerceCreateAddress(newData)
            } else {
              await createAddressAsync(newData as never)
            }
          }
        }

        if (callback) {
          callback(newData)
        }
      } catch (error) {
        console.error('Address submission error:', error)
        // Error is already handled by toast in the mutation hooks
      } finally {
        setIsSubmitting(false)
      }
    },
    [initialData, skipSubmission, callback, addressID, ecommerceUpdateAddress, ecommerceCreateAddress, updateAddressAsync, createAddressAsync, isSubmitting],
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <FormItem>
            <Label htmlFor="firstName">First name*</Label>
            <Input
              id="firstName"
              autoComplete="given-name"
              {...register('firstName', { required: 'First name is required.' })}
            />
            {errors.firstName && <FormError message={errors.firstName.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="lastName">Last name*</Label>
            <Input
              autoComplete="family-name"
              id="lastName"
              {...register('lastName', { required: 'Last name is required.' })}
            />
            {errors.lastName && <FormError message={errors.lastName.message} />}
          </FormItem>
        </div>

        <FormItem>
          <Label htmlFor="addressLine1">Address*</Label>
          <Input
            id="addressLine1"
            autoComplete="address-line1"
            {...register('addressLine1', { required: 'Address is required.' })}
          />
          {errors.addressLine1 && <FormError message={errors.addressLine1.message} />}
        </FormItem>

        <div className="flex flex-col md:flex-row gap-4">
          <FormItem>
            <Label htmlFor="city">City*</Label>
            <Input
              id="city"
              autoComplete="address-level2"
              {...register('city', { required: 'City is required.' })}
            />
            {errors.city && <FormError message={errors.city.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="postalCode">Zip Code*</Label>
            <Input
              id="postalCode"
              {...register('postalCode', { required: 'Postal code is required.' })}
            />
            {errors.postalCode && <FormError message={errors.postalCode.message} />}
          </FormItem>
        </div>

        <FormItem>
          <Label htmlFor="country">Country*</Label>
          <Select
            {...register('country', {
              required: 'Country is required.',
            })}
            onValueChange={(value) => {
              setValue('country', value, { shouldValidate: true })
            }}
            required
            defaultValue={initialData?.country || ''}
          >
            <SelectTrigger id="country" className="w-full">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              {supportedCountries.map((country) => {
                const value = typeof country === 'string' ? country : country.value
                const label =
                  typeof country === 'string'
                    ? country
                    : typeof country.label === 'string'
                      ? country.label
                      : value

                return (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          {errors.country && <FormError message={errors.country.message} />}
        </FormItem>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  )
}
