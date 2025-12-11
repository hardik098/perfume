'use client'

import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { WishlistIcon } from '@/components/product/WishlistIcon'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/utilities/cn'
import { Star } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInUSD, originalPrice, title, productType, badges, averageRating, reviewCount } = product

  let price = priceInUSD
  const variants = product.variants?.docs

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (
      variant &&
      typeof variant === 'object' &&
      variant?.priceInUSD &&
      typeof variant.priceInUSD === 'number'
    ) {
      price = variant.priceInUSD
    }
  }

  // Calculate discount percentage
  const discountPercentage = originalPrice && price && originalPrice > price 
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false
  const hasBadges = Boolean(badges && badges.length > 0)

  // Use product rating if available
  const rating = averageRating || 4.5
  const reviews = reviewCount || 0

  return (
    <Link className="group block h-full w-full" href={`/products/${product.slug}`}>
      <Card className="relative mx-auto flex h-full min-h-[520px] w-full max-w-[340px] flex-shrink-0 flex-col !gap-2 !py-4 overflow-visible border-none shadow-none duration-300 sm:max-w-[340px] sm:!gap-3 sm:!py-5 lg:max-w-[340px]">
        <div className="relative w-full flex-1 min-h-[320px] rounded-[7px] bg-[#f2f2f2]">
          {image ? (
            <div className="absolute inset-0 h-full w-full overflow-hidden rounded-[12px]">
              <Media
                className="h-full w-full rounded-[12px] object-contain"
                imgClassName="h-full w-full rounded-[12px] object-contain"
                resource={image}
                width={480}
                height={480}
              />
            </div>
          ) : (
            <div className="absolute inset-0 flex h-full w-full items-center justify-center rounded-[5px] bg-[#f2f2f2]">
              <span className="text-sm text-gray-400">No Image</span>
            </div>
          )}

          {hasBadges && (
            <div className="absolute left-3 top-3 z-20 flex flex-col gap-0.5">
              {badges?.slice(0, 1).map((badge, index) => (
                <Badge
                  key={index}
                  variant="default"
                  className={cn(
                    'rounded px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-wide shadow-[0_4px_10px_rgba(15,23,42,0.10)] sm:text-[0.65rem]',
                    {
                      'bg-red-500 hover:bg-red-500': badge.type === 'sale',
                      'bg-emerald-500 hover:bg-emerald-500': badge.type === 'new',
                      'bg-blue-500 hover:bg-blue-500': badge.type === 'bestseller',
                      'bg-purple-500 hover:bg-purple-500': badge.type === 'exclusive',
                      'bg-orange-500 hover:bg-orange-500': badge.type === 'limited',
                    }
                  )}
                >
                  {badge.text}
                </Badge>
              ))}
            </div>
          )}

        </div>

        {/* Product Info */}
        <CardContent className="flex flex-col gap-1 pb-1 pt-1 px-0 mx-0 w-full">
          <div className="flex items-start justify-between">
            {/* Product Type */}
            {productType ? (
              <div className="text-[10px] font-semibold uppercase tracking-[0.35em] text-gray-400">
                {productType.replace('_', ' ')}
              </div>
            ) : (
              <span />
            )}

           
              <WishlistIcon productId={product.id || ''} />
          </div>

          {/* Product Title */}
          <p className="min-h-[2.2rem] text-[0.95rem] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-slate-600 sm:text-[1.05rem]">
            {title}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-slate-800">{rating.toFixed(1)}</span>
            </div>
            <span className="flex items-center gap-2">
              <span
                className="inline-flex items-center justify-center rounded-full bg-blue-200 w-4 h-4"
                title="Verified"
                aria-label="Verified"
              >
                <svg
                  className="h-4 w-4 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="10" fill="currentColor" />
                  <path
                    d="M8.5 12.3l-2-2a.75.75 0 0 1 1.06-1.06l1.47 1.47 3.47-3.47a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0z"
                    fill="#fff"
                  />
                </svg>
              </span>
              ({reviews > 1000 ? `${(reviews / 1000).toFixed(1)}K` : reviews} Reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-start justify-between pt-1">
            <div className="flex items-baseline gap-1.5">
              {typeof price === 'number' && price > 0 && (
                <Price amount={price} className="text-[0.95rem] font-semibold text-slate-900 sm:text-[1.05rem] py-0.5" />
              )}
              {originalPrice && price && originalPrice > price && (
                <Price amount={originalPrice} className="text-[0.7rem] text-slate-400 line-through sm:text-xs py-0.5" />
              )}
            </div>

            {discountPercentage > 0 && (
              <Badge
                variant="default"
                className="rounded bg-emerald-500 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide text-white shadow-[0_4px_10px_rgba(15,23,42,0.10)] sm:text-[0.7rem]"
              >
                {discountPercentage}% OFF
              </Badge>
            )}
          </div>

          {/* Add to Cart Button */}
          <button className="mt-auto w-full min-w-[220px] bg-black py-3 text-[13px] font-semibold uppercase tracking-[0.28em] text-white transition-colors hover:bg-[#0b1424] rounded-[7px] sm:text-[14px]">
            ADD TO CART
          </button>
        </CardContent>
      </Card>
    </Link>
  )
}