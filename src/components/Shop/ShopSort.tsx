'use client'

import { ChevronDown } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

export function ShopSort() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('sort', value)
    } else {
      params.delete('sort')
    }
    // Reset to page 1 when sort changes
    params.delete('page')
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">SORT BY</span>
      <select
        className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        onChange={(e) => handleSortChange(e.target.value)}
        value={searchParams.get('sort') || ''}
      >
        <option value="">Default</option>
        <option value="title">Name: A to Z</option>
        <option value="-title">Name: Z to A</option>
        <option value="priceInUSD">Price: Low to High</option>
        <option value="-priceInUSD">Price: High to Low</option>
        <option value="-averageRating">Rating</option>
        <option value="-createdAt">Newest First</option>
      </select>
      <ChevronDown className="w-4 h-4 text-gray-500" />
    </div>
  )
}
