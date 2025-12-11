'use client'

import { MobileHeader } from '@/components/AccountNav/MobileHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateProfile } from '@/lib/mutations'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface EditProfileFormProps {
  user: { firstName?: string; lastName?: string; contactNumber?: string | null; birthdate?: string | null; gender?: string }
}

export function EditProfileForm({ user }: EditProfileFormProps) {
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    contactNumber: user.contactNumber || '',
    birthdate: user.birthdate ? new Date(user.birthdate).toISOString().split('T')[0] : '',
    gender: user.gender || ''
  })
  const [message, setMessage] = useState('')
  const router = useRouter()

  const { mutate: updateProfile, isPending: isLoading } = useUpdateProfile({
    onSuccess: () => {
      setMessage('Profile updated successfully!')
      setTimeout(() => {
        router.push('/account')
      }, 2000)
    },
    onError: (error) => {
      setMessage(error.message || 'Failed to update profile')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    updateProfile({ data: formData })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
      {/* Mobile Header - Only visible on mobile */}
      <MobileHeader title="Profile" backHref="/account" />

      <div>
        <Label htmlFor="firstName" className="!text-sm !font-medium !text-gray-700 !mb-1 !block">
          First Name :
        </Label>
        <Input
          id="firstName"
          name="firstName"
          type="text"
          value={formData.firstName}
          onChange={handleChange}
          required
          className="!w-full !rounded-md !border !border-gray-300 !px-3 !py-2.5 md:!py-2 !text-base md:!text-sm"
        />
      </div>

      <div>
        <Label htmlFor="lastName" className="!text-sm !font-medium !text-gray-700 !mb-1 !block">
          Last Name :
        </Label>
        <Input
          id="lastName"
          name="lastName"
          type="text"
          value={formData.lastName}
          onChange={handleChange}
          required
          className="!w-full !rounded-md !border !border-gray-300 !px-3 !py-2.5 md:!py-2 !text-base md:!text-sm"
        />
      </div>
    
      <div>
        <Label htmlFor="contactNumber" className="!text-sm !font-medium !text-gray-700 !mb-1 !block">
          Contact Number :
        </Label>
        <div className="flex items-center !w-full !rounded-md !border !border-gray-300 overflow-hidden">
          <div className="flex items-center !px-2 md:!px-3 !py-2.5 md:!py-2 !bg-gray-50 !border-r !border-gray-300">
            <span className="!text-sm !font-medium">+91</span>
          </div>
          <Input
            id="contactNumber"
            name="contactNumber"
            type="tel"
            value={formData.contactNumber?.replace(/^\+91/, '') || ''}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '') // Only allow digits
              setFormData(prev => ({
                ...prev,
                contactNumber: value ? `+91${value}` : ''
              }))
            }}
            className="!flex-1 !border-0 !rounded-none !px-3 !py-2.5 md:!py-2 !text-base md:!text-sm focus:!ring-0"
            placeholder=""
          />
        </div>
      </div>

      <div>
        <Label htmlFor="birthdate" className="!text-sm !font-medium !text-gray-700 !mb-1 !block">
          Birthdate :
        </Label>
        <div className="relative">
          <Input
            id="birthdate"
            name="birthdate"
            type="date"
            value={formData.birthdate}
            onChange={handleChange}
            className="!w-full !rounded-md !border !border-gray-300 !px-3 !py-2.5 md:!py-2 !text-base md:!text-sm"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-base md:text-sm">
            📅
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="gender" className="!text-sm !font-medium !text-gray-700 !mb-1 !block">
          Gender :
        </Label>
        <select
          id="gender"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          className="!w-full !rounded-md !border !border-gray-300 !px-3 !py-2.5 md:!py-2 !bg-white !text-base md:!text-sm focus:!outline-none focus:!ring-2 focus:!ring-purple-500 focus:!border-purple-500"
        >
          <option value="">Select a gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
          <option value="prefer_not_to_say">Prefer not to say</option>
        </select>
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm md:text-base ${
          message.includes('successfully') 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <div className="flex flex-row gap-3 md:gap-4 mt-4 md:mt-8">
        <Button 
          type="button" 
          variant="outline"
          onClick={() => router.push('/account')}
          className="!border-[rgb(32,2,100)] !text-[rgb(32,2,100)] !bg-white hover:!bg-gray-50 !w-auto !py-2.5 md:!py-2"
        >
          Cancel
        </Button>
        
        <Button 
          type="submit" 
          disabled={isLoading}
          className="!bg-[rgb(32,2,100)] hover:!bg-[rgba(32,2,100,0.85)] !text-white !w-auto !py-2.5 md:!py-2"
        >
          {isLoading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  )
}