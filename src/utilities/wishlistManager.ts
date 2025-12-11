import configPromise from '@payload-config'
import { getPayload } from 'payload'

/**
 * Add a product to user's wishlist
 * Returns true if added, false if already exists
 */
export async function addToWishlist(userId: string, productId: string): Promise<boolean> {
  try {
    const payload = await getPayload({ config: configPromise })
    
    // Check if product is already in wishlist
    const existing = await payload.find({
      collection: 'wishlists',
      where: {
        and: [
          {
            user: {
              equals: userId,
            },
          },
          {
            product: {
              equals: productId,
            },
          },
        ],
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      return false // Already in wishlist
    }

    // Add to wishlist
    await payload.create({
      collection: 'wishlists',
      data: {
        user: userId,
        product: productId,
        addedAt: new Date().toISOString(),
      },
    })

    return true
  } catch (_error) {
    // Error adding to wishlist - return false to indicate failure
    return false
  }
}

/**
 * Remove a product from user's wishlist
 */
export async function removeFromWishlist(userId: string, productId: string): Promise<boolean> {
  try {
    const payload = await getPayload({ config: configPromise })
    
    const existing = await payload.find({
      collection: 'wishlists',
      where: {
        and: [
          {
            user: {
              equals: userId,
            },
          },
          {
            product: {
              equals: productId,
            },
          },
        ],
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      await payload.delete({
        collection: 'wishlists',
        id: existing.docs[0].id,
      })
      return true
    }

    return false
  } catch (_error) {
    // Error removing from wishlist - return false to indicate failure
    return false
  }
}

/**
 * Check if a product is in user's wishlist
 */
export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
  try {
    const payload = await getPayload({ config: configPromise })
    
    const existing = await payload.find({
      collection: 'wishlists',
      where: {
        and: [
          {
            user: {
              equals: userId,
            },
          },
          {
            product: {
              equals: productId,
            },
          },
        ],
      },
      limit: 1,
    })

    return existing.docs.length > 0
  } catch (_error) {
    // Error checking wishlist - return false to indicate not in wishlist
    return false
  }
}

/**
 * Get user's wishlist
 */
export async function getWishlist(userId: string, limit: number = 50) {
  try {
    const payload = await getPayload({ config: configPromise })
    
    const result = await payload.find({
      collection: 'wishlists',
      where: {
        user: {
          equals: userId,
        },
      },
      sort: '-addedAt',
      limit,
      depth: 2, // Include product details
    })

    return result.docs
  } catch (_error) {
    // Error getting wishlist - return empty array
    return []
  }
}
