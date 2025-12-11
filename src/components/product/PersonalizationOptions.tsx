'use client'

import { Price } from '@/components/Price'
import type { PersonalizationSettings } from '@/types/GlobalSettings'
import { cn } from '@/utilities/cn'
import { Pencil } from 'lucide-react'
import React, { useState } from 'react'

interface PersonalizationOptionsProps {
  options: PersonalizationSettings
}

export const PersonalizationOptions: React.FC<PersonalizationOptionsProps> = ({ options }) => {
  const [isSelected, setIsSelected] = useState(false)

  if (!options.enablePersonalization) {
    return null
  }

  const handleToggle = () => {
    setIsSelected(!isSelected)
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleToggle}
        className={cn(
          'w-full flex items-center justify-between p-4 border rounded-lg transition-all hover:shadow-md',
          isSelected
            ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
            : 'border-gray-200 hover:border-gray-300'
        )}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <Pencil className="w-5 h-5 text-gray-600" />
          </div>
          <div className="text-left">
            <p className="font-medium text-sm">{options.personalizationTitle || 'Personalize'}</p>
            <p className="text-xs text-gray-600">{options.personalizationDescription || 'Add personalization'}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold text-sm">
            <Price amount={options.personalizationPrice || 0} />
          </p>
        </div>
      </button>
    </div>
  )
}
