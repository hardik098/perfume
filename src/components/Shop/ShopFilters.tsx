'use client'

import { Plus, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export function ShopFilters() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    // Reset to page 1 when filters change
    params.delete('page')
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span className="font-medium">FILTER</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Filters</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Product Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Type
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                onChange={(e) => handleFilterChange('productType', e.target.value)}
                value={searchParams.get('productType') || ''}
              >
                <option value="">All Types</option>
                <option value="perfume">Perfume</option>
                <option value="bath_body">Bath & Body</option>
                <option value="cosmetics">Cosmetics</option>
                <option value="skincare">Skincare</option>
                <option value="gift_set">Gift Set</option>
              </select>
            </div>

            {/* Gender Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                onChange={(e) => handleFilterChange('gender', e.target.value)}
                value={searchParams.get('gender') || ''}
              >
                <option value="">All Genders</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            {/* Price Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                value={searchParams.get('priceRange') || ''}
              >
                <option value="">All Prices</option>
                <option value="0-500">Under ₹500</option>
                <option value="500-1000">₹500 - ₹1000</option>
                <option value="1000-2000">₹1000 - ₹2000</option>
                <option value="2000+">Above ₹2000</option>
              </select>
            </div>

            {/* Clear Filters */}
            <button
              onClick={() => {
                router.push('?')
                setIsOpen(false)
              }}
              className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
