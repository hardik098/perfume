'use client'

import { useProtectedAction } from '@/hooks/useProtectedAction'
import { useCreateReview } from '@/lib/mutations'
import type { Review } from '@/payload-types'
import { useAuth } from '@/providers/Auth'
import type { GlobalSettings } from '@/types/GlobalSettings'
import { cn } from '@/utilities/cn'
import { Star } from 'lucide-react'
import React, { useState } from 'react'

interface ReviewSectionProps {
  reviews: Review[]
  productId: string
  averageRating?: number
  reviewCount?: number
  globalSettings?: GlobalSettings | null
}

interface ReviewFormData {
  customerName: string
  customerEmail: string
  rating: number
  reviewText: string
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({
  reviews,
  productId,
  averageRating = 0,
  reviewCount = 0,
  globalSettings,
}) => {
  const { user } = useAuth()
  const { executeProtectedAction } = useProtectedAction()
  const [filterRating, setFilterRating] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest')
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  // Form state
  const [formData, setFormData] = useState<ReviewFormData>({
    customerName: '',
    customerEmail: '',
    rating: 0,
    reviewText: ''
  })

  // Centralized mutation hook
  const { mutate: createReview, isPending: isSubmitting } = useCreateReview({
    onSuccess: () => {
      setSubmitMessage({
        type: 'success',
        text: 'Review submitted successfully'
      })
      // Reset form
      setFormData({
        customerName: '',
        customerEmail: '',
        rating: 0,
        reviewText: ''
      })
      // Close form after 2 seconds
      setTimeout(() => {
        setShowReviewForm(false)
        setSubmitMessage(null)
        // Refresh page to show new review
        window.location.reload()
      }, 2000)
    },
    onError: (error) => {
      setSubmitMessage({
        type: 'error',
        text: error.message || 'Failed to submit review'
      })
    },
  })

  // Filter and sort reviews
  const filteredReviews = reviews
    .filter(review => {
      if (!review.approved) return false
      if (filterRating === null) return true
      return review.rating === filterRating
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'highest':
          return b.rating - a.rating
        case 'lowest':
          return a.rating - b.rating
        default:
          return 0
      }
    })

  // Calculate rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating && r.approved).length,
    percentage: reviews.length > 0 
      ? (reviews.filter(r => r.rating === rating && r.approved).length / reviews.length) * 100
      : 0
  }))


  const handleInputChange = (field: keyof ReviewFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleRatingClick = (rating: number) => {
    setFormData(prev => ({
      ...prev,
      rating
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitMessage(null)

    createReview({
      productId,
      ...formData,
    })
  }

  return (
    <div className="space-y-8">
      {/* Review Summary */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Overall Rating */}
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex justify-center items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'w-5 h-5',
                    i < Math.floor(averageRating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  )}
                />
              ))}
            </div>
            <p className="text-gray-600">Based on {reviewCount} reviews</p>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {ratingDistribution.map(({ rating, count, percentage }) => (
              <div key={rating} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setFilterRating(null)}
            className={cn(
              'px-3 py-1 text-sm rounded-full border transition-colors',
              filterRating === null
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            )}
          >
            All
          </button>
          {[5, 4, 3, 2, 1].map(rating => (
            <button
              key={rating}
              onClick={() => setFilterRating(rating)}
              className={cn(
                'px-3 py-1 text-sm rounded-full border transition-colors',
                filterRating === rating
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              )}
            >
              {rating} Star{rating !== 1 ? 's' : ''}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <select
            value={sortBy}
             onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'highest' | 'lowest')}
            className="px-3 py-1 text-sm border border-gray-300 rounded-lg bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </div>

      {/* Write Review Button */}
      <div className="text-center">
        <button
          onClick={() => {
            executeProtectedAction({
              requireAuth: true,
              loginPromptMessage: 'Login to write a review and share your experience with others',
              action: () => {
                setShowReviewForm(!showReviewForm)
              },
            })
          }}
          className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          {user ? 'Write a Review' : 'Login to Write a Review'}
        </button>
      </div>

      {/* Customer Photos & Videos */}
      {globalSettings?.productPageSettings?.showCustomerPhotos && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {globalSettings.productPageSettings.customerPhotosTitle}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {/* Mock customer photos - in real implementation, these would come from review data */}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-500 text-xs">Photo {i}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <button className="text-sm text-primary hover:underline">See more</button>
          </div>
        </div>
      )}

      {/* Review Form */}
      {showReviewForm && (
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Write Your Review</h3>
          
          {/* Submit Message */}
          {submitMessage && (
            <div className={cn(
              'mb-4 p-3 rounded-lg',
              submitMessage.type === 'success' 
                ? 'bg-green-100 text-green-800 border border-green-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            )}>
              {submitMessage.text}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Rating *
              </label>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleRatingClick(i + 1)}
                    className={cn(
                      'w-8 h-8 transition-colors',
                      i < formData.rating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300 hover:text-yellow-400'
                    )}
                  >
                    <Star className="w-full h-full" />
                  </button>
                ))}
              </div>
              {formData.rating > 0 && (
                <p className="text-sm text-gray-600 mt-1">
                  {formData.rating} star{formData.rating !== 1 ? 's' : ''}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                value={formData.customerName}
                onChange={(e) => handleInputChange('customerName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter your name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Email *
              </label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter your email"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review *
              </label>
              <textarea
                rows={4}
                value={formData.reviewText}
                onChange={(e) => handleInputChange('reviewText', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Share your experience with this product..."
                required
              />
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting || formData.rating === 0}
                className={cn(
                  'px-6 py-2 rounded-lg transition-colors',
                  isSubmitting || formData.rating === 0
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-primary text-white hover:bg-primary/90'
                )}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowReviewForm(false)
                  setSubmitMessage(null)
                  setFormData({
                    customerName: '',
                    customerEmail: '',
                    rating: 0,
                    reviewText: ''
                  })
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
            <div key={review.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{review.customerName}</h4>
                    {review.verified && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'w-4 h-4',
                            i < review.rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700">{review.reviewText}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No reviews found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
