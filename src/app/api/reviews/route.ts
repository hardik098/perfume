import type { Review } from '@/payload-types'

import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(request: NextRequest) {
  try {
    const { productId, customerName, customerEmail, rating, reviewText } = await request.json()
    
    // Validate required fields
    if (!productId || !customerName || !customerEmail || !rating || !reviewText) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(customerEmail)) {
      return NextResponse.json(
        { message: 'Please enter a valid email address' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    
    // Get current user (optional - for verified purchases)
    const customerUser = await getCustomerFromRequest(headersList)
    
    // Check if product exists
    const product = await payload.findByID({
      collection: 'products',
      id: productId,
    })

    if (!product) {
      return NextResponse.json(
        { message: 'Product not found' },
        { status: 404 }
      )
    }

    // Create the review
    const review = await payload.create({
      collection: 'reviews',
      data: {
        product: productId,
        customerName,
        customerEmail,
        rating: Number(rating),
        reviewText,
        verified: Boolean(customerUser), // Mark as verified if user is logged in
        approved: true, // Auto-approve reviews for immediate visibility
      },
    })

    // Update product statistics after creating review
    try {
      // Fetch all approved reviews for this product
      const allReviews = await payload.find({
        collection: 'reviews',
        where: {
          product: { equals: productId },
          approved: { equals: true },
        },
        limit: 1000,
      })

      // Calculate new statistics
      const approvedReviews = allReviews.docs
      let averageRating = 0
      let reviewCount = 0

      if (approvedReviews.length > 0) {
        const totalRating = approvedReviews.reduce((sum: number, review: Review) => sum + review.rating, 0)
        averageRating = Math.round((totalRating / approvedReviews.length) * 10) / 10
        reviewCount = approvedReviews.length
      }

      // Update the product with new statistics
      await payload.update({
        collection: 'products',
        id: productId,
        data: {
          averageRating,
          reviewCount,
        },
      })
    } catch (_error) {
      // Don't fail the review creation if stats update fails
    }

    return NextResponse.json(
      { 
        message: 'Review submitted successfully and is now visible!',
        review: review.id 
      },
      { status: 201 }
    )
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json(
      { message: 'An error occurred while submitting the review' },
      { status: 500 }
    )
  }
}
