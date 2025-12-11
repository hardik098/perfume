'use client'

import type { PromoBannerBlock as PromoBannerBlockProps } from '@/payload-types'
import { cn } from '@/utilities/cn'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'

type PromoItem = { text?: string; backgroundColor?: string; textColor?: string }

export const PromoBannerBlock: React.FC<
  PromoBannerBlockProps & {
    id?: string | number
    className?: string
  }
> = ({ className, items, autoplay, autoplayInterval, isSticky }) => {
  const promoItems: PromoItem[] = Array.isArray(items) ? (items as PromoItem[]) : []
  const autoPlayEnabled = autoplay !== undefined ? autoplay : true
  const interval = autoplayInterval || 5000
  const [currentIndex, setCurrentIndex] = useState(0)

  const itemsLength = promoItems.length

  const nextSlide = useCallback(() => {
    if (itemsLength > 0) {
      setCurrentIndex((prev) => (prev + 1) % itemsLength)
    }
  }, [itemsLength])

  const prevSlide = useCallback(() => {
    if (itemsLength > 0) {
      setCurrentIndex((prev) => (prev - 1 + itemsLength) % itemsLength)
    }
  }, [itemsLength])

  useEffect(() => {
    if (!autoPlayEnabled || itemsLength === 0 || itemsLength === 1) return

    const intervalMs = typeof interval === 'number' ? interval : 5000

    const intervalId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % itemsLength)
    }, intervalMs)

    return () => clearInterval(intervalId)
  }, [autoPlayEnabled, interval, itemsLength])

  if (itemsLength === 0) {
    return null
  }

  const currentItem = promoItems[currentIndex]
  const bgColor = currentItem?.backgroundColor || 'black'
  const txtColor = currentItem?.textColor || 'white'
  const sticky = isSticky !== undefined ? isSticky : true

  const bgColorClasses = {
    black: 'bg-black',
    dark: 'bg-gray-900',
    red: 'bg-red-600',
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    purple: 'bg-purple-600',
    gray: 'bg-gray-800',
  }

  const textColorClasses = {
    white: 'text-white',
    black: 'text-black',
    yellow: 'text-yellow-300',
  }

  return (
    <div
      className={cn(
        'w-full py-3 text-center overflow-hidden relative',
        bgColorClasses[bgColor as keyof typeof bgColorClasses] || 'bg-black',
        textColorClasses[txtColor as keyof typeof textColorClasses] || 'text-white',
        {
          'sticky top-0 z-50': sticky,
        },
        className,
      )}
    >
      <div className="container relative flex items-center justify-center">
        <div
          className="flex items-center justify-center text-sm md:text-base font-medium transition-opacity duration-500 px-10"
          key={currentIndex}
        >
          <span>{currentItem?.text || 'Promotional message'}</span>
        </div>

        {/* Navigation buttons - only show if more than 1 item */}
        {itemsLength > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 p-1.5 rounded-full hover:bg-white/20 transition-all"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 p-1.5 rounded-full hover:bg-white/20 transition-all"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
