'use client'

import { cn } from '@/utilities/cn'
import React from 'react'

interface ProductFiltersProps {
  className?: string
  onFilterChange?: (filters: FilterState) => void
}

interface FilterState {
  category?: string
  productType?: string
  gender?: string
  priceRange?: string
  rating?: string
  sortBy?: string
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  className,
  onFilterChange,
}) => {
  const [filters, setFilters] = React.useState<FilterState>({})

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  return (
    <div className={cn('space-y-6', className)}>
      <h3 className="text-lg font-semibold">Filters</h3>
      
      {/* Product Type Filter */}
      <div>
        <label className="block text-sm font-medium mb-2">Product Type</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.productType || ''}
          onChange={(e) => handleFilterChange('productType', e.target.value)}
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
        <label className="block text-sm font-medium mb-2">Gender</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.gender || ''}
          onChange={(e) => handleFilterChange('gender', e.target.value)}
        >
          <option value="">All Genders</option>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="unisex">Unisex</option>
        </select>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-sm font-medium mb-2">Category</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.category || ''}
          onChange={(e) => handleFilterChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="perfumes">Perfumes</option>
          <option value="cosmetics">Cosmetics</option>
          <option value="skincare">Skincare</option>
          <option value="bath-body">Bath & Body</option>
          <option value="gift-sets">Gift Sets</option>
        </select>
      </div>

      {/* Price Range Filter */}
      <div>
        <label className="block text-sm font-medium mb-2">Price Range</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.priceRange || ''}
          onChange={(e) => handleFilterChange('priceRange', e.target.value)}
        >
          <option value="">All Prices</option>
          <option value="0-500">Under ₹500</option>
          <option value="500-1000">₹500 - ₹1000</option>
          <option value="1000-2000">₹1000 - ₹2000</option>
          <option value="2000+">Above ₹2000</option>
        </select>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="block text-sm font-medium mb-2">Rating</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.rating || ''}
          onChange={(e) => handleFilterChange('rating', e.target.value)}
        >
          <option value="">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
        </select>
      </div>

      {/* Sort By */}
      <div>
        <label className="block text-sm font-medium mb-2">Sort By</label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md"
          value={filters.sortBy || ''}
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
        >
          <option value="">Default</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
          <option value="rating">Rating</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {/* Clear Filters */}
      <button
        className="w-full p-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
        onClick={() => {
          setFilters({})
          onFilterChange?.({})
        }}
      >
        Clear All Filters
      </button>
    </div>
  )
}
