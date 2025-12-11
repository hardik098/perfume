/**
 * Hook to fetch account counts (addresses, orders, wishlist)
 * Uses React Query for caching and automatic refetching
 * Now uses batched endpoint for better performance
 */

import { useQuery } from '@tanstack/react-query'

import { CACHE_DURATION } from '@/lib/constants'
import { httpRequest } from '@/lib/http-client'

export interface AccountCounts {
  addresses: number
  orders: number
  wishlist: number
}

export interface UseAccountCountsOptions {
  enabled?: boolean
}

export const useAccountCounts = (options?: UseAccountCountsOptions) => {
  const { enabled = true } = options || {}

  return useQuery({
    queryKey: ['account-counts'],
    queryFn: async () => {
      // Single batched request instead of multiple parallel requests
      const counts = await httpRequest<AccountCounts>({ 
        path: '/api/account/counts' 
      })

      return {
        addresses: counts.addresses || 0,
        orders: counts.orders || 0,
        wishlist: counts.wishlist || 0,
      } as AccountCounts
    },
    enabled,
    staleTime: CACHE_DURATION.SHORT, // 2 minutes
    gcTime: CACHE_DURATION.MEDIUM, // 5 minutes
  })
}


