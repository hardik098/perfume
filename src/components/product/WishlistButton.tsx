'use client'

import { Button } from '@/components/ui/button'
import { useProtectedAction } from '@/hooks/useProtectedAction'
import { useAddToWishlist, useRemoveFromWishlist } from '@/lib/mutations'
import { useAuth } from '@/providers/Auth'
import { useGetApiWishlists } from '@/sdk'
import { cn } from '@/utilities/cn'
import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'

interface WishlistButtonProps {
  productId: string
  className?: string
  size?: 'default' | 'sm' | 'lg' | 'icon'
  variant?: 'default' | 'outline' | 'ghost'
}

/**
 * Wishlist button component with auth guard
 * 
 * Requires user to be authenticated before adding to wishlist
 * Shows auth modal if user is not logged in
 * 
 * @example
 * ```tsx
 * <WishlistButton productId={product.id} />
 * ```
 */
export function WishlistButton({
  productId,
  className,
  size = 'icon',
  variant = 'outline',
}: WishlistButtonProps) {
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

  const handleClick = () => {
    executeProtectedAction({
      requireAuth: true,
      loginPromptMessage: 'Login to save items to your wishlist and access them from any device',
      onSuccessMessage: isInWishlist
        ? 'Removed from wishlist'
        : 'Added to wishlist',
      onErrorMessage: isInWishlist
        ? 'Failed to remove from wishlist'
        : 'Failed to add to wishlist',
      action: () => {
        if (isInWishlist && wishlistItemId) {
          // Remove from wishlist
          removeFromWishlist({ id: wishlistItemId })
        } else {
          // Add to wishlist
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
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      disabled={isLoading}
      className={cn('rounded-full', className)}
      aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={cn(
          'h-4 w-4 transition-colors',
          isInWishlist && 'fill-red-500 text-red-500'
        )}
      />
      {size !== 'icon' && (
        <span className="ml-2">
          {isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
        </span>
      )}
    </Button>
  )
}

