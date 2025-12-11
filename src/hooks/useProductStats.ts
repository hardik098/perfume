import { useUpdateProductStats } from '@/lib/mutations'
import { useCallback } from 'react'

interface ProductStats {
  averageRating: number
  reviewCount: number
}

interface UseProductStatsReturn {
  updateProductStats: (productId: string) => Promise<ProductStats>
  calculateStats: (reviews: { approved: boolean; rating: number }[]) => ProductStats
  isUpdating: boolean
}

export const useProductStats = (): UseProductStatsReturn => {
  // Centralized mutation hook
  const { mutateAsync: updateStats, isPending: isUpdating } = useUpdateProductStats()

  const calculateStats = useCallback((reviews: { approved: boolean; rating: number }[]): ProductStats => {
    const approvedReviews = reviews.filter(review => review.approved)
    
    if (approvedReviews.length === 0) {
      return {
        averageRating: 0,
        reviewCount: 0
      }
    }

    const totalRating = approvedReviews.reduce((sum, review) => sum + review.rating, 0)
    const averageRating = totalRating / approvedReviews.length

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      reviewCount: approvedReviews.length
    }
  }, [])

  const updateProductStats = useCallback(
    async (productId: string): Promise<ProductStats> => {
      // Use centralized mutation
      const result = await updateStats({ productId })
      return result.stats as ProductStats
    },
    [updateStats],
  )

  return {
    updateProductStats,
    calculateStats,
    isUpdating,
  }
}
