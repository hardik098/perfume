'use client'

import { Media } from '@/components/Media'
import type { HeroSliderBlock as HeroSliderBlockProps } from '@/payload-types'
import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'

export const HeroSliderBlock: React.FC<
  HeroSliderBlockProps & {
    id?: string | number
    className?: string
  }
> = ({ slides = [], autoplay = true, autoplayInterval = 4500 }) => {
  const [currentSlide, setCurrentSlide] = useState(1) // Start at 1 because of cloned slide
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoplay)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const sliderRef = useRef<HTMLDivElement>(null)

  const slidesLength = slides?.length || 0

  const goToSlide = useCallback((index: number) => {
    if (!isTransitioning) {
      setIsTransitioning(true)
      setCurrentSlide(index + 1) // +1 to account for cloned first slide
      setIsAutoPlaying(false)
    }
  }, [isTransitioning])

  const nextSlide = useCallback(() => {
    if (slidesLength > 0 && !isTransitioning) {
      setIsTransitioning(true)
      setCurrentSlide((prev) => prev + 1)
    }
  }, [slidesLength, isTransitioning])

  const prevSlide = useCallback(() => {
    if (slidesLength > 0 && !isTransitioning) {
      setIsTransitioning(true)
      setCurrentSlide((prev) => prev - 1)
    }
  }, [slidesLength, isTransitioning])

  // Handle infinite loop by resetting position when reaching cloned slides
  useEffect(() => {
    if (!isTransitioning) return

    const handleTransitionEnd = () => {
      // Only reset if we're actually at a cloned slide
      if (currentSlide === slidesLength + 1) {
        setIsTransitioning(false)
        // Use requestAnimationFrame to ensure smooth reset
        requestAnimationFrame(() => {
          setCurrentSlide(1)
        })
      } else if (currentSlide === 0) {
        setIsTransitioning(false)
        requestAnimationFrame(() => {
          setCurrentSlide(slidesLength)
        })
      } else {
        setIsTransitioning(false)
      }
    }

    const timer = setTimeout(handleTransitionEnd, 750) 
    return () => clearTimeout(timer)
  }, [currentSlide, slidesLength, isTransitioning])

  // Autoplay with hover pause
  useEffect(() => {
    if (!isAutoPlaying || !autoplay || slidesLength === 0 || isHovering) return

    const intervalMs = autoplayInterval && typeof autoplayInterval === 'number' ? autoplayInterval : 4500

    const interval = setInterval(() => {
      if (!isTransitioning) {
        setIsTransitioning(true)
        setCurrentSlide((prev) => prev + 1)
      }
    }, intervalMs)

    return () => clearInterval(interval)
  }, [isAutoPlaying, autoplay, autoplayInterval, slidesLength, isHovering, isTransitioning])

  useEffect(() => {
    if (slidesLength === 0) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide()
      } else if (e.key === 'ArrowRight') {
        nextSlide()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [prevSlide, nextSlide, slidesLength])

  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [currentTranslate, setCurrentTranslate] = useState(0)
  const containerWidth = useRef(0)

  const onTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    setStartX(e.targetTouches[0].clientX)
    setIsAutoPlaying(false)
    containerWidth.current = sliderRef.current?.offsetWidth || 0
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const currentPosition = e.targetTouches[0].clientX
    setCurrentTranslate(currentPosition - startX)
  }

  const onTouchEnd = () => {
    setIsDragging(false)
    const movedBy = currentTranslate
    const threshold = containerWidth.current * 0.1 // 10% of container width for easier sliding

    if (movedBy < -threshold) {
      nextSlide()
    } else if (movedBy > threshold) {
      prevSlide()
    }

    setCurrentTranslate(0)
  }

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault() // Prevent default drag behavior
    setIsDragging(true)
    setStartX(e.clientX)
    setIsAutoPlaying(false)
    containerWidth.current = sliderRef.current?.offsetWidth || 0
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault() // Prevent default drag behavior
    const currentPosition = e.clientX
    setCurrentTranslate(currentPosition - startX)
  }

  const onMouseUp = () => {
    setIsDragging(false)
    const movedBy = currentTranslate
    const threshold = containerWidth.current * 0.1 // 10% of container width for easier sliding

    if (movedBy < -threshold) {
      nextSlide()
    } else if (movedBy > threshold) {
      prevSlide()
    }

    setCurrentTranslate(0)
  }

  const onMouseLeave = () => {
    if (isDragging) onMouseUp()
    setIsHovering(false)
  }

  const onMouseEnter = () => {
    setIsHovering(true)
  }

  if (!slides || slides.length === 0) {
    return null
  }

  // Create array with cloned slides for infinite loop
  const extendedSlides = [
    slides[slides.length - 1], // Clone of last slide at the beginning
    ...slides,
    slides[0], // Clone of first slide at the end
  ]

  return (
    <section
      className="relative w-full h-[70vh] md:h-[80vh] bg-white overflow-hidden select-none"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
      ref={sliderRef}
    >
      <div
        className="flex h-full will-change-transform"
        style={{
          transform: `translateX(calc(-${currentSlide * 100}% + ${currentTranslate}px))`,
          transition: isDragging || !isTransitioning ? 'none' : 'transform 750ms cubic-bezier(0.25, 0.1, 0.25, 1)',
        }}
      >
        {extendedSlides.map((slide, index) => {
          const hasResponsiveImages = slide.useResponsiveImages && slide.mobileImage
          const hasImage = slide.image && typeof slide.image === 'object'

          return (
            <div
              key={`slide-${index}`}
              className="relative w-full h-full flex-shrink-0"
            >
              {/* Gradient Overlays for readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30 z-10 pointer-events-none" />

              {hasImage ? (
                <>
                  {hasResponsiveImages ? (
                    <>
                      {/* Desktop Image */}
                      <div className="hidden md:block h-full w-full pointer-events-none">
                        <Media
                          resource={slide.image || undefined}
                          className="h-full w-full pointer-events-none"
                          imgClassName="h-full w-full object-cover pointer-events-none select-none"
                          alt={slide.altText || undefined}
                        />
                      </div>
                      {/* Mobile Image */}
                      <div className="block md:hidden h-full w-full pointer-events-none">
                        <Media
                          resource={slide.mobileImage || undefined}
                          className="h-full w-full pointer-events-none"
                          imgClassName="h-full w-full object-cover pointer-events-none select-none"
                          alt={slide.altText || undefined}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="h-full w-full pointer-events-none">
                      <Media
                        resource={slide.image || undefined}
                        className="h-full w-full pointer-events-none"
                        imgClassName="h-full w-full object-cover pointer-events-none select-none"
                        alt={slide.altText || undefined}
                      />
                    </div>
                  )}
                  {slide.link && (
                    <Link
                      href={slide.link}
                      className="absolute inset-0 z-20"
                      aria-label="Slide link"
                      draggable={false}
                    />
                  )}
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200" />
              )}
            </div>
          )
        })}
      </div>

      {/* Pagination Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 ease-out rounded-full ${(currentSlide === index + 1) || (currentSlide === 0 && index === slides.length - 1) || (currentSlide === slides.length + 1 && index === 0)
                  ? 'w-3 h-3 bg-white opacity-100'
                  : 'w-2 h-2 bg-white opacity-50 hover:opacity-80'
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
