'use client'

import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import { RichText } from '@/components/RichText'
import { ExclusiveOffers } from '@/components/product/ExclusiveOffers'
import { PersonalizationOptions } from '@/components/product/PersonalizationOptions'
import { TrustBadges } from '@/components/product/TrustBadges'
import { WishlistButton } from '@/components/product/WishlistButton'
import type { Product } from '@/payload-types'
import type { GlobalSettings } from '@/types/GlobalSettings'
import { cn } from '@/utilities/cn'
import { Share2, Star, Truck } from 'lucide-react'
import React, { useState } from 'react'
import { toast } from 'sonner'

interface ProductDetailsProps {
  product: Product
  globalSettings?: GlobalSettings | null
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product, globalSettings }) => {
  const [selectedGiftOption, setSelectedGiftOption] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)

  const {
    title,
    shortDescription,
    priceInUSD,
    originalPrice,
    giftOptions,
    averageRating,
    reviewCount,
    keyBenefits,
  } = product

  const currentPrice = priceInUSD || 0
  const hasDiscount = originalPrice && originalPrice > currentPrice
  const discountPercentage = hasDiscount 
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1) {
      setQuantity(newQuantity)
    }
  }


  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: shortDescription ?? undefined,
          url: window.location.href,
        })
      } catch (_error) {
        // User cancelled share or error occurred
        // Do nothing - silent fail is expected behavior
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Link copied to clipboard!')
      } catch (_error) {
        toast.error('Failed to copy link')
      }
    }
  }

  return (
    <div className="space-y-6 relative">
      {/* Share Button - Top Right */}
      <button
        onClick={handleShare}
        className="absolute top-0 right-0 w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        title="Share Product"
      >
        <Share2 className="w-4 h-4 text-gray-600" />
      </button>

      {/* Product Title & Rating */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 pr-12">{title}</h1>
        
        {/* Rating */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'w-4 h-4',
                  i < Math.floor(averageRating || 0)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                )}
              />
            ))}
          </div>
          <span className="text-sm text-gray-600">
            {averageRating?.toFixed(1) || '0.0'} ({reviewCount || 0} reviews)
          </span>
        </div>

        {/* Product Type */}
        <div className="text-sm text-gray-600 mb-4">
          TYPE - Gift Box
        </div>
      </div>

      {/* Price */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold text-gray-900">
            <Price amount={currentPrice} />
          </span>
          {hasDiscount && (
            <>
              <span className="text-xl text-gray-500 line-through">
                <Price amount={originalPrice} />
              </span>
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                {discountPercentage}% OFF
              </span>
            </>
          )}
        </div>
        {hasDiscount && (
          <p className="text-sm text-green-600 font-medium">
            You save <Price amount={originalPrice - currentPrice} />
          </p>
        )}
      </div>

      {/* Short Description */}
      {shortDescription && (
        <div className="text-gray-600">
          <p>{shortDescription}</p>
        </div>
      )}

      {/* Gift Box Options */}
      {giftOptions && giftOptions.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Gift Box Options</h3>
          <div className="flex flex-wrap gap-2">
            {giftOptions.map((option, index) => (
              <button
                key={option.id || index}
                onClick={() => setSelectedGiftOption(option.id || index.toString())}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  selectedGiftOption === (option.id || index.toString())
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
                )}
              >
                {option.name}
                {option.price && (
                  <span className="ml-2 text-xs opacity-75">
                    (+<Price amount={option.price} />)
                  </span>
                )}
              </button>
            ))}
          </div>
          {selectedGiftOption && (
            <div className="text-sm text-gray-600">
              {giftOptions.find(option => (option.id || giftOptions.indexOf(option).toString()) === selectedGiftOption)?.description}
            </div>
          )}
        </div>
      )}

      {/* Quantity Selector */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Quantity</label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleQuantityChange(quantity - 1)}
            disabled={quantity <= 1}
            className={cn(
              "w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center transition-colors",
              quantity <= 1 
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "hover:bg-gray-50 hover:border-gray-400"
            )}
          >
            -
          </button>
          <div className="flex items-center gap-2">
            <span className="w-12 text-center font-medium text-lg">{quantity}</span>
            <span className="text-sm text-gray-500">
              {quantity === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            onClick={() => handleQuantityChange(quantity + 1)}
            className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 hover:border-gray-400 transition-colors"
          >
            +
          </button>
        </div>
        {quantity > 1 && (
          <div className="text-sm text-gray-600">
            Total: <Price amount={currentPrice * quantity} />
            {hasDiscount && (
              <span className="ml-2 text-green-600">
                (Save <Price amount={(originalPrice - currentPrice) * quantity} />)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Trust Badges */}
      <TrustBadges 
        badges={product.enableCustomTrustBadges && product.customTrustBadges 
          ? product.customTrustBadges 
          : globalSettings?.trustBadges || []} 
      />

      {/* Key Benefits */}
      {keyBenefits && (
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900">Key Benefits</h3>
          <div className="text-sm text-gray-600">
            <RichText data={keyBenefits} />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <AddToCart product={product} quantity={quantity} />
        <div className="flex items-center justify-center">
          <WishlistButton 
            productId={product.id} 
            variant="outline" 
            size="default"
            className="w-full border-gray-300 hover:bg-gray-50"
          />
        </div>
      </div>

      {/* Personalization Options */}
      {globalSettings?.personalizationSettings?.enablePersonalization && (
        <PersonalizationOptions options={globalSettings.personalizationSettings} />
      )}

      {/* Exclusive Offers */}
      <ExclusiveOffers 
        offers={product.enableCustomExclusiveOffers && product.customExclusiveOffers 
          ? product.customExclusiveOffers 
          : globalSettings?.exclusiveOffers || []} 
      />

      {/* Shipping Info */}
      {globalSettings?.shippingInfo && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Truck className="w-4 h-4" />
          <span>{globalSettings.shippingInfo.freeShippingText}</span>
        </div>
      )}
    </div>
  )
}
