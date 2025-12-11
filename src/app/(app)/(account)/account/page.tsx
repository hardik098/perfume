import type { Metadata } from 'next'

import { MobileHeader } from '@/components/AccountNav/MobileHeader'
import { Button } from '@/components/ui/button'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'

export default async function AccountPage() {
  const { user } = await getAuthenticatedUser('Please login to access your account settings.')

  return (
    <>
      <div className="bg-white !p-0 md:p-8 md:rounded-lg">
        {/* Content Padding for Mobile */}
        <div className="!px-1 md:!px-0">
          {/* Hello Greeting - Above header on mobile */}
          <h1 className="!text-xl md:!text-2xl !font-medium !mb-4 md:!mb-8 !text-center">
            Hello {user.firstName || user.lastName || user.contactNumber || 'User'}
          </h1>

          {/* Mobile Header - Only visible on mobile */}
          <MobileHeader title="Profile" backHref="/" />

          <div className="space-y-4 md:space-y-3">
            <div className="flex items-center">
              <label className="!text-md !font-medium !text-gray-700 !min-w-[160px]">First Name :</label>
              <p className="!text-md !font-bold">{user.firstName || ''}</p>
            </div>
            
            <div className="flex items-center">
              <label className="!text-md !font-medium !text-gray-700 !min-w-[160px]">Last Name :</label>
              <p className="!text-md !font-bold">{user.lastName || ''}</p>
            </div>
            
            
            <div className="flex items-center">
              <label className="!text-md !font-medium !text-gray-700 !min-w-[160px]">Contact Number :</label>
              <p className="!text-md !font-bold">{user.contactNumber || ''}</p>
            </div>
            
            <div className="flex items-center">
              <label className="!text-md !font-medium !text-gray-700 !min-w-[160px]">Birthdate :</label>
              <p className="!text-md !font-bold">
                {user.birthdate ? new Date(user.birthdate).toLocaleDateString() : ''}
              </p>
            </div>
            
            <div className="flex items-center">
              <label className="!text-md !font-medium !text-gray-700 !min-w-[160px]">Gender :</label>
              <p className="!text-md !font-bold">
                {user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : ''}
              </p>
            </div>
          </div>
          
          <div className="mt-4 md:mt-8 !pb-2 md:!pb-0">
            <Button
              asChild
              className="!bg-[rgb(32,2,100)] hover:!bg-[rgba(32,2,100,0.85)] !text-white !w-auto"
            >
              <Link href="/account/edit">Edit</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

export const metadata: Metadata = {
  description: 'Create an account or log in to your existing account.',
  openGraph: mergeOpenGraph({
    title: 'Account',
    url: '/account',
  }),
  title: 'Account',
}
