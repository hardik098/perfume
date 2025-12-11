import type { Metadata } from 'next'

import { MobileHeader } from '@/components/AccountNav/MobileHeader'
import { AddressListing } from '@/components/addresses/AddressListing'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export default async function AddressesPage() {
  await getAuthenticatedUser('Please login to access your account settings.')

  return (
    <>
      <div className="border p-8 rounded-lg bg-primary-foreground">
        <MobileHeader title="Address" />
        <h1 className="text-3xl font-medium mb-8">Addresses</h1>

        <div className="mb-8">
          <AddressListing />
        </div>

        <CreateAddressModal />
      </div>
    </>
  )
}

export const metadata: Metadata = {
  description: 'Manage your addresses.',
  openGraph: mergeOpenGraph({
    title: 'Addresses',
    url: '/account/addresses',
  }),
  title: 'Addresses',
}
