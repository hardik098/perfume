'use client'

import { Price } from '@/components/Price'
import type { ExclusiveOffer } from '@/types/GlobalSettings'
import React from 'react'

interface ExclusiveOffersProps {
  offers: ExclusiveOffer[]
}

export const ExclusiveOffers: React.FC<ExclusiveOffersProps> = ({ offers }) => {
  if (!offers || offers.length === 0) {
    return null
  }

  const activeOffers = offers.filter(offer => offer.isActive === true)

  if (activeOffers.length === 0) {
    return null
  }

  return (
    <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        <h3 className="font-bold text-gray-900 text-lg">Exclusive Offers</h3>
      </div>
      <div className="space-y-3">
        {activeOffers.map((offer, index) => (
          <div key={index} className="bg-white rounded-lg p-4 border border-red-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-bold text-gray-900 text-base">{offer.title}</p>
                <p className="text-sm text-gray-600 mt-1">{offer.description}</p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <div className="text-right">
                  <span className="font-bold text-lg text-red-600">
                    <Price amount={offer.price} />
                  </span>
                </div>
                <button className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors text-sm">
                  {offer.buttonText || 'Get Offer'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
