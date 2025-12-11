'use client'

import { AddressItem } from '@/components/addresses/AddressItem'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { Button } from '@/components/ui/button'
import { Address, User } from '@/payload-types'
import React from 'react'

type Props = {
  address: Partial<Address> | undefined
  setAddress: React.Dispatch<React.SetStateAction<Partial<Address> | undefined>>
  user: User | null | undefined
  email: string
  emailEditable: boolean
  label: 'Billing' | 'Shipping'
  disabled?: boolean
  description?: string
}

export const CheckoutAddressSection: React.FC<Props> = ({
  address,
  setAddress,
  user,
  email,
  emailEditable,
  label,
  disabled = false,
  description,
}) => {
  const isValidEmail = !user && email && !emailEditable

  return address ? (
    <div>
      <AddressItem
        actions={
          <Button
            variant={'outline'}
            disabled={disabled}
            onClick={(e) => {
              e.preventDefault()
              setAddress(undefined)
            }}
          >
            Remove
          </Button>
        }
        address={address}
      />
    </div>
  ) : user ? (
    <CheckoutAddresses heading={`${label} address`} setAddress={setAddress} description={description} />
  ) : (
    <CreateAddressModal
      disabled={!isValidEmail}
      callback={(addr) => {
        setAddress(addr)
      }}
      skipSubmission={true}
    />
  )
}

