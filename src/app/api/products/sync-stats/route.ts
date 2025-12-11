import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(_request: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    
    // Get all products
    const products = await payload.find({
      collection: 'products',
      limit: 1000,
    })

    const updatedProducts = []

    for (const product of products.docs) {
      // Fetch all approved reviews for this product
      const reviews = await payload.find({
        collection: 'reviews',
        where: {
          product: { equals: product.id },
          approved: { equals: true },
        },
        limit: 1000,
      })

      // Calculate statistics
      const approvedReviews = reviews.docs
      let averageRating = 0
      let reviewCount = 0

      if (approvedReviews.length > 0) {
        const totalRating = approvedReviews.reduce((sum: number, review: { rating: number }) => sum + review.rating, 0)
        averageRating = Math.round((totalRating / approvedReviews.length) * 10) / 10
        reviewCount = approvedReviews.length
      }

      // Update the product with new statistics
      await payload.update({
        collection: 'products',
        id: product.id,
        data: {
          averageRating,
          reviewCount,
        },
      })

      updatedProducts.push({
        id: product.id,
        title: product.title,
        averageRating,
        reviewCount,
      })
    }

    return NextResponse.json({
      message: `Successfully updated statistics for ${updatedProducts.length} products`,
      updatedProducts,
    })
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json(
      { message: 'An error occurred while syncing product statistics' },
      { status: 500 }
    )
  }
}
