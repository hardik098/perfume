import { MobileHeader } from '@/components/AccountNav/MobileHeader'
import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import type { Order, Product } from '@/payload-types'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import type { Metadata } from 'next'
import Link from 'next/link'

export default async function TopOrderedPage() {
  const { user, payload } = await getAuthenticatedUser('Please login to access your top ordered products.')

  let topOrderedProducts: Product[] = []
  try {
    // Get user's orders
    const ordersResult = await payload.find({
      collection: 'orders',
      where: {
        customer: {
          equals: user.id,
        },
      },
      depth: 2,
      limit: 100,
    })

    // Count product occurrences
    const productCounts: { [key: string]: { product: Product; count: number } } = {}
    
    ordersResult.docs.forEach((order: Order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          if (item.product && typeof item.product === 'object') {
            const product = item.product as Product
            const productId = product.id
            if (productCounts[productId]) {
              productCounts[productId].count += item.quantity || 1
            } else {
              productCounts[productId] = {
                product,
                count: item.quantity || 1
              }
            }
          }
        })
      }
    })

    // Sort by count and get top products
    topOrderedProducts = Object.values(productCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 20)
      .map(item => item.product)

  } catch (_error) {
    // Error fetching top ordered products - handled gracefully with empty array
  }

  return (
    <div className="bg-white p-8 rounded-lg">
      <MobileHeader title="Top Ordered Products" />
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-medium">Top Ordered Products</h1>
        <span className="text-gray-500">
          {topOrderedProducts.length} {topOrderedProducts.length === 1 ? 'product' : 'products'}
        </span>
      </div>

      {topOrderedProducts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-500 mb-6">Your most ordered products will appear here once you start shopping.</p>
           <Link 
             href="/products" 
             className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
           >
             Start Shopping
           </Link>
        </div>
      ) : (
        <Grid>
          {topOrderedProducts.map((product) => (
            <ProductGridItem key={product.id} product={product} />
          ))}
        </Grid>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Your most ordered products.',
  title: 'Top Ordered Products',
}
