import { MobileHeader } from '@/components/AccountNav/MobileHeader'
import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import type { Product, Wishlist } from '@/payload-types'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import { getWishlist } from '@/utilities/wishlistManager'
import type { Metadata } from 'next'
import Link from 'next/link'

export default async function WishlistPage() {
  const { user } = await getAuthenticatedUser('Please login to access your wishlist.')

  let wishlistItems: Wishlist[] = []
  try {
    wishlistItems = await getWishlist(user.id, 50) as Wishlist[]
  } catch (_error) {
    // Error fetching wishlist - handled gracefully with empty array
  }

  // Filter out items where product is not populated (is a string ID)
  const validItems = wishlistItems.filter(
    (item) => item.product && typeof item.product === 'object'
  ) as Array<Wishlist & { product: Product }>

  return (
    <div className="bg-white p-8 rounded-lg">
      <MobileHeader title="My Wishlist" />
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-medium">My Wishlist</h1>
        <span className="text-gray-500">
          {validItems.length} {validItems.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {validItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 mb-6">Save items you love for later by adding them to your wishlist.</p>
          <Link 
            href="/products" 
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <Grid>
          {validItems.map((item) => (
            <ProductGridItem key={item.id} product={item.product} />
          ))}
        </Grid>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Your wishlist items.',
  title: 'Wishlist',
}
