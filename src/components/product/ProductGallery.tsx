'use client'

import { Media } from '@/components/Media'
import type { Media as MediaType, VariantOption } from '@/payload-types'
import { cn } from '@/utilities/cn'
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import React, { useState } from 'react'

interface ProductGalleryProps {
  gallery: Array<{
    image: string | MediaType
    variantOption?: (string | null) | VariantOption
  }>
  title: string
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ gallery, title }) => {
  const [selectedImage, setSelectedImage] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)

  const mainImage = gallery[selectedImage]?.image

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % gallery.length)
  }

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + gallery.length) % gallery.length)
  }

  const toggleZoom = () => {
    setIsZoomed(!isZoomed)
  }

  if (!gallery?.length) {
    return (
      <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
        <span className="text-gray-500">No images available</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-white border">
        {mainImage && (
          <div className="relative w-full h-full group">
            <Media
              resource={mainImage}
              className={cn(
                'w-full h-full object-cover transition-transform duration-300',
                isZoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
              )}
              onClick={toggleZoom}
            />
            
            {/* Zoom Icon */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-black/50 text-white p-2 rounded-full">
                <ZoomIn className="w-4 h-4" />
              </div>
            </div>

            {/* Navigation Arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Image Counter */}
            {gallery.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {selectedImage + 1} / {gallery.length}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Thumbnail Gallery */}
      {gallery.length > 1 && (
        <div className="relative">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {gallery.map((item, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={cn(
                  'flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all',
                  selectedImage === index
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <Media
                  resource={item.image}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
          
          {/* Thumbnail Navigation Arrows */}
          <button
            onClick={() => {
              const container = document.querySelector('.scrollbar-hide')
              if (container) {
                container.scrollLeft -= 100
              }
            }}
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-white bg-opacity-80 p-1 shadow-lg"
          >
            <ChevronLeft className="h-4 w-4 text-gray-700" />
          </button>
          <button
            onClick={() => {
              const container = document.querySelector('.scrollbar-hide')
              if (container) {
                container.scrollLeft += 100
              }
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-white bg-opacity-80 p-1 shadow-lg"
          >
            <ChevronRight className="h-4 w-4 text-gray-700" />
          </button>
        </div>
      )}

      {/* Image Info */}
      <div className="text-sm text-gray-600">
        <p className="font-medium">{title}</p>
        <p className="text-xs text-gray-500">
          {gallery.length} image{gallery.length !== 1 ? 's' : ''} available
        </p>
      </div>
    </div>
  )
}
