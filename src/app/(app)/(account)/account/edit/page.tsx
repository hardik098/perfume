import { EditProfileForm } from '@/components/forms/EditProfileForm'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import type { Metadata } from 'next'

export default async function EditProfilePage() {
  const { user } = await getAuthenticatedUser('Please login to edit your profile.')

  return (
    <div className="bg-white !p-2 md:p-8 rounded-lg">
      <h1 className="!text-xl md:!text-2xl !font-medium !mb-4 md:!mb-8 !text-center">
        Hello {user.firstName || user.lastName || user.contactNumber || 'User'}
      </h1>
         
      <div className="max-w-2xl">
        <EditProfileForm user={user as unknown as { firstName?: string; lastName?: string; contactNumber?: string | null; birthdate?: string | null; gender?: string }} />
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Edit your profile information.',
  title: 'Edit Profile',
}
