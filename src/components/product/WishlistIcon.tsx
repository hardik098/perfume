'use client'

import { useProtectedAction } from '@/hooks/useProtectedAction'
import { useAddToWishlist, useRemoveFromWishlist } from '@/lib/mutations'
import { useAuth } from '@/providers/Auth'
import { useGetApiWishlists } from '@/sdk'
import { cn } from '@/utilities/cn'
import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'

interface WishlistIconProps {
  productId: string
  className?: string
}

/**
 * Compact wishlist icon for product grid items
 * Shows in top-right corner of product cards
 */
export function WishlistIcon({ productId, className }: WishlistIconProps) {
  const { user, status } = useAuth()
  const { executeProtectedAction, isAuthenticated } = useProtectedAction()
  const [wishlistItemId, setWishlistItemId] = useState<string | null>(null)

  // Fetch user's wishlist to check if product is already in it
  const { data: wishlistData } = useGetApiWishlists(
    user ? {} : undefined,
    {
      query: {
        enabled: isAuthenticated && status === 'loggedIn',
      },
    }
  )

  // Check if product is in wishlist
  const currentWishlistItem = wishlistData?.data?.docs?.find(
    (item) => {
      const product = item.product
      return product === productId || (typeof product === 'object' && product !== null && 'id' in product && product.id === productId)
    }
  )
  const isInWishlist = Boolean(currentWishlistItem)

  // Update wishlist item ID when data changes
  useEffect(() => {
    if (currentWishlistItem?.id && typeof currentWishlistItem.id === 'string') {
      setWishlistItemId(currentWishlistItem.id)
    } else {
      setWishlistItemId(null)
    }
  }, [currentWishlistItem])

  // Add to wishlist mutation
  const { mutate: addToWishlist, isPending: isAdding } = useAddToWishlist()

  // Remove from wishlist mutation
  const { mutate: removeFromWishlist, isPending: isRemoving } = useRemoveFromWishlist({
    onSuccess: () => {
      setWishlistItemId(null)
    },
  })

  const isLoading = isAdding || isRemoving

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    executeProtectedAction({
      requireAuth: true,
      loginPromptMessage: 'Login to save items to your wishlist',
      onSuccessMessage: isInWishlist ? 'Removed from wishlist' : 'Added to wishlist',
      onErrorMessage: isInWishlist ? 'Failed to remove from wishlist' : 'Failed to add to wishlist',
      action: () => {
        if (isInWishlist && wishlistItemId) {
          removeFromWishlist({ id: wishlistItemId })
        } else {
          addToWishlist({
            data: {
              product: productId,
            } as never,
          })
        }
      },
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={cn(
        'w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-200 hover:bg-gray-50 transition-all',
        isLoading && 'opacity-50 cursor-not-allowed',
        className
      )}
      aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={cn(
          'h-4 w-4 transition-colors',
          isInWishlist ? 'fill-black text-black' : 'text-gray-700'
        )}
      />
    </button>
  )
}

