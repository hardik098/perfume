import type { Review } from '@/payload-types'
import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(request: NextRequest) {
  try {
    const { productId } = await request.json()
    
    if (!productId) {
      return NextResponse.json(
        { message: 'Product ID is required' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config: configPromise })
    
    // Fetch all approved reviews for this product
    const reviews = await payload.find({
      collection: 'reviews',
      where: {
        product: { equals: productId },
        approved: { equals: true },
      },
      limit: 1000, // Get all reviews
    })

    // Calculate statistics
    const approvedReviews = reviews.docs
    let averageRating = 0
    let reviewCount = 0

    if (approvedReviews.length > 0) {
      const totalRating = approvedReviews.reduce((sum: number, review: Review) => sum + review.rating, 0)
      averageRating = Math.round((totalRating / approvedReviews.length) * 10) / 10 // Round to 1 decimal place
      reviewCount = approvedReviews.length
    }

    // Update the product with new statistics
    const updatedProduct = await payload.update({
      collection: 'products',
      id: productId,
      data: {
        averageRating,
        reviewCount,
      },
    })

    return NextResponse.json({
      message: 'Product statistics updated successfully',
      stats: {
        averageRating,
        reviewCount,
      },
      product: updatedProduct.id,
    })
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json(
      { message: 'An error occurred while updating product statistics' },
      { status: 500 }
    )
  }
}
