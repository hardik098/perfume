'use client'

import { cn } from '@/utilities/cn'
import { Award, Clock, Globe, Shield } from 'lucide-react'
import React from 'react'

import type { TrustBadge } from '@/types/GlobalSettings'

interface TrustBadgesProps {
  badges: TrustBadge[]
}

export const TrustBadges: React.FC<TrustBadgesProps> = ({ badges }) => {
  if (!badges || badges.length === 0) {
    return null
  }

  const getIcon = (title: string) => {
    const titleLower = title.toLowerCase()
    if (titleLower.includes('long lasting') || titleLower.includes('lasting')) {
      return <Clock className="w-6 h-6" />
    }
    if (titleLower.includes('certified') || titleLower.includes('india')) {
      return <Award className="w-6 h-6" />
    }
    if (titleLower.includes('imported') || titleLower.includes('oils')) {
      return <Globe className="w-6 h-6" />
    }
    if (titleLower.includes('made in') || titleLower.includes('india')) {
      return <Shield className="w-6 h-6" />
    }
    return <Award className="w-6 h-6" />
  }

  const getColorClasses = (color: string | null | undefined) => {
    switch (color) {
      case 'green':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'blue':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'purple':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'orange':
        return 'bg-orange-50 text-orange-700 border-orange-200'
      case 'red':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'yellow':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-6">
      {badges.map((badge, index) => (
        <div key={index} className="flex flex-col items-center text-center p-3 rounded-lg border">
          <div className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center mb-3 border-2',
            getColorClasses(badge.color)
          )}>
            {getIcon(badge.title)}
          </div>
          <span className="text-sm font-semibold text-gray-800">{badge.title}</span>
          {badge.description && (
            <span className="text-xs text-gray-600 mt-1">{badge.description}</span>
          )}
        </div>
      ))}
    </div>
  )
}
