'use client'

import { Media } from '@/components/Media'
import type { TestimonialsBlock as TestimonialsBlockProps } from '@/payload-types'
import { ChevronLeft, ChevronRight, Instagram, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import React, { useCallback, useEffect, useMemo, useState } from 'react'

export const TestimonialsBlockClient: React.FC<
  TestimonialsBlockProps & {
    id?: string | number
    className?: string
  }
> = ({ className, heading, testimonials, showWhatsApp, whatsappNumber }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const totalCount = testimonials?.length || 0

  // Determine layout configuration based on testimonial count
  const layoutConfig = useMemo(() => {
    if (totalCount === 1) {
      return {
        positions: [0],
        showNavigation: false,
      }
    } else if (totalCount === 2) {
      return {
        positions: [0, 1],
        showNavigation: true,
      }
    } else {
      return {
        positions: [-2, -1, 0, 1, 2],
        showNavigation: true,
      }
    }
  }, [totalCount])

  // Get testimonial at a specific offset from current index (circular)
  const getTestimonialAt = useCallback(
    (offset: number) => {
      if (!testimonials || totalCount === 0) return null
      const index = (currentIndex + offset + totalCount) % totalCount
      return testimonials[index]
    },
    [currentIndex, testimonials, totalCount],
  )

  // Get actual index for a position offset
  const getIndexForPosition = useCallback(
    (offset: number) => {
      return (currentIndex + offset + totalCount) % totalCount
    },
    [currentIndex, totalCount],
  )

  // Navigate to a specific testimonial
  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === currentIndex) return

      setIsTransitioning(true)
      setCurrentIndex(targetIndex)
      setIsPaused(true)
      setIsAutoPlaying(false)

      // Reset transition state after animation
      setTimeout(() => {
        setIsTransitioning(false)
      }, 800)

      // Resume auto-play after 10 seconds of inactivity
      setTimeout(() => {
        setIsPaused(false)
        setIsAutoPlaying(true)
      }, 10000)
    },
    [currentIndex],
  )

  // Handle click on a testimonial
  const handleTestimonialClick = useCallback(
    (position: number) => {
      const targetIndex = getIndexForPosition(position)
      goToSlide(targetIndex)
    },
    [getIndexForPosition, goToSlide],
  )

  // Navigate to previous testimonial
  const goToPrevious = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    const prevIndex = (currentIndex - 1 + totalCount) % totalCount
    goToSlide(prevIndex)
    // Blur button after click to remove focus
    if (e?.currentTarget) {
      setTimeout(() => {
        e.currentTarget.blur()
      }, 0)
    }
  }, [currentIndex, totalCount, goToSlide])

  // Navigate to next testimonial
  const goToNext = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    const nextIndex = (currentIndex + 1) % totalCount
    goToSlide(nextIndex)
    // Blur button after click to remove focus
    if (e?.currentTarget) {
      setTimeout(() => {
        e.currentTarget.blur()
      }, 0)
    }
  }, [currentIndex, totalCount, goToSlide])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goToPrevious()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goToNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToPrevious, goToNext])

  // Auto-rotation effect
  useEffect(() => {
    if (!isAutoPlaying || isPaused || totalCount <= 1) {
      return
    }

    const interval = setInterval(() => {
      setIsTransitioning(true)
      setCurrentIndex((prev) => (prev + 1) % totalCount)
      setTimeout(() => {
        setIsTransitioning(false)
      }, 800)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, isPaused, totalCount])

  // Build displayed testimonials based on layout
  const displayedTestimonials = useMemo(() => {
    return layoutConfig.positions.map((offset) => ({
      testimonial: getTestimonialAt(offset),
      position: offset,
      actualIndex: getIndexForPosition(offset),
    }))
  }, [layoutConfig.positions, getTestimonialAt, getIndexForPosition])


  const currentTestimonial = testimonials?.[currentIndex]

  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`
    : '#'

  // Get styling based on position and total count
  const getOpacity = useCallback(
    (position: number) => {
      if (totalCount === 1) return 1
      if (totalCount === 2) return position === 0 ? 1 : 0.85
      if (position === 0) return 1 // Center - 100%
      if (Math.abs(position) === 1) return 0.85 // Adjacent - 85%
      return 0.65 // Outer - 65%
    },
    [totalCount],
  )

  const getScale = useCallback(
    (position: number) => {
      if (totalCount === 1) return 1.2
      if (totalCount === 2) return position === 0 ? 1.2 : 0.85
      if (position === 0) return 1.2 
      if (Math.abs(position) === 1) return 0.85 // Adjacent - 85%
      return 0.7 // Outer - 70%
    },
    [totalCount],
  )

  const getSize = useCallback(
    (position: number) => {
      if (totalCount === 1) return 'w-28 h-28 md:w-32 md:h-32'
      if (totalCount === 2) {
        return position === 0 ? 'w-24 h-24 md:w-28 md:h-28' : 'w-20 h-20 md:w-24 md:h-24'
      }
      if (position === 0) return 'w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36' // Center - larger
      if (Math.abs(position) === 1) return 'w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28' // Adjacent - medium
      return 'w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24' // Outer - smaller
    },
    [totalCount],
  )

  // Early return after all hooks
  if (!testimonials || testimonials.length === 0) {
    return null
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideInText {
            from {
              transform: translateY(10px);
            }
            to {
              transform: translateY(0);
            }
          }
          @keyframes arrowSlideLeft {
            0% {
              transform: translateX(0);
            }
            50% {
              transform: translateX(-2px);
            }
            100% {
              transform: translateX(0);
            }
          }
          @keyframes arrowSlideRight {
            0% {
              transform: translateX(0);
            }
            50% {
              transform: translateX(2px);
            }
            100% {
              transform: translateX(0);
            }
          }
          .arrow-button:hover .arrow-icon {
            animation: arrowSlideLeft 0.6s ease-in-out;
          }
          .arrow-button-right:hover .arrow-icon {
            animation: arrowSlideRight 0.6s ease-in-out;
          }
          .arrow-icon {
            display: inline-block;
            will-change: transform;
          }
          .arrow-button,
          .arrow-button-right {
            transform: translateY(-50%) !important;
            top: 50% !important;
          }
          .arrow-button:active,
          .arrow-button:focus,
          .arrow-button:hover,
          .arrow-button-right:active,
          .arrow-button-right:focus,
          .arrow-button-right:hover {
            transform: translateY(-50%) !important;
            outline: none !important;
            top: 50% !important;
          }
          .testimonial-image-container img,
          .testimonial-image-container picture,
          .testimonial-image-container img *,
          .testimonial-image-container picture * {
            user-select: none !important;
            -webkit-user-drag: none !important;
            -khtml-user-drag: none !important;
            -moz-user-drag: none !important;
            -o-user-drag: none !important;
            pointer-events: none !important;
            draggable: false !important;
          }
        `
      }} />
      <section 
        className={`relative py-12 md:py-16 lg:py-20 px-4 bg-white ${className || ''}`}
        style={{ isolation: 'isolate' }}
      >
      <div className="container mx-auto max-w-5xl">
        {/* Heading */}
        <h2 className="!text-2xl !font-medium !text-black uppercase !tracking-widest text-center mb-12 md:mb-16">
          {heading || 'WHAT OUR CUSTOMERS HAVE TO SAY'}
        </h2>

        {/* Testimonials Slider */}
        <div 
          className="group flex flex-col items-center gap-10 md:gap-12"
          style={{ 
            transition: 'none',
            transitionProperty: 'none',
          }}
        >
          {/* Profile Pictures Row */}
          <div className="relative w-full flex justify-center">
            {/* Previous Button */}
            {layoutConfig.showNavigation && totalCount > 2 && (
              <button
                onClick={goToPrevious}
                className="arrow-button absolute left-0 md:-left-16 top-1/2 z-10 p-2 bg-transparent opacity-0 group-hover:opacity-100 focus:outline-none"
                aria-label="Previous testimonial"
                style={{
                  transform: 'translateY(-50%)',
                  transition: 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  willChange: 'opacity',
                  position: 'absolute',
                }}
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
              >
                <ChevronLeft 
                  className="arrow-icon w-6 h-6 md:w-7 md:h-7 text-black"
                />
              </button>
            )}

            {/* Testimonials Container */}
            <div 
              className="flex items-center justify-center gap-6 md:gap-8 lg:gap-10"
              style={{ 
                transition: 'gap 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              }}
            >
              {displayedTestimonials.map(({ testimonial, position, actualIndex }) => {
                if (!testimonial) return null

                const hasResponsiveImages = testimonial.useResponsiveImages && testimonial.mobileProfileImage
                const hasImage = testimonial.profileImage && typeof testimonial.profileImage === 'object'
                
                const opacity = getOpacity(position)
                const scale = getScale(position)
                const size = getSize(position)
                const isCenter = position === 0

                return (
                  <button
                    key={`${testimonial.id || actualIndex}-${position}`}
                    onClick={() => handleTestimonialClick(position)}
                    draggable={false}
                    className={`${size} rounded-full overflow-hidden shrink-0 focus:outline-none ${
                      isCenter
                        ? 'shadow-2xl cursor-default drop-shadow-lg'
                        : 'cursor-pointer hover:shadow-lg'
                    }`}
                    style={{
                      opacity,
                      transform: `scale(${scale}) translateZ(0)`,
                      transition: 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1), transform 1s cubic-bezier(0.4, 0, 0.2, 1), filter 1s cubic-bezier(0.4, 0, 0.2, 1)',
                      transitionProperty: 'opacity, transform, filter',
                      transitionDuration: '1000ms',
                      transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
                      filter: isCenter ? 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.15))' : 'none',
                      willChange: isTransitioning ? 'opacity, transform' : 'auto',
                    } as React.CSSProperties}
                    aria-label={`View testimonial from ${testimonial.customerName}`}
                    aria-current={isCenter ? 'true' : 'false'}
                    disabled={isCenter}
                  >
                    {hasImage ? (
                      <>
                        {hasResponsiveImages ? (
                          <>
                            {/* Desktop Image */}
                            <div className="testimonial-image-container hidden md:block w-full h-full">
                              <Media
                                resource={testimonial.profileImage || undefined}
                                className="w-full h-full object-cover pointer-events-none select-none"
                              />
                            </div>
                            {/* Mobile Image */}
                            <div className="testimonial-image-container block md:hidden w-full h-full">
                              <Media
                                resource={testimonial.mobileProfileImage || undefined}
                                className="w-full h-full object-cover pointer-events-none select-none"
                              />
                            </div>
                          </>
                        ) : (
                          <div className="testimonial-image-container w-full h-full">
                            <Media
                              resource={testimonial.profileImage || undefined}
                              className="w-full h-full object-cover pointer-events-none select-none"
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <span className="text-gray-500 text-xs font-medium">No image</span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Next Button */}
            {layoutConfig.showNavigation && totalCount > 2 && (
              <button
                onClick={goToNext}
                className="arrow-button-right absolute right-0 md:-right-16 top-1/2 z-10 p-2 bg-transparent opacity-0 group-hover:opacity-100 focus:outline-none"
                aria-label="Next testimonial"
                style={{
                  transform: 'translateY(-50%)',
                  transition: 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  willChange: 'opacity',
                  position: 'absolute',
                }}
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
              >
                <ChevronRight 
                  className="arrow-icon w-6 h-6 md:w-7 md:h-7 text-black"
                />
              </button>
            )}
          </div>

          {/* Dot Indicators - Hidden as per design */}
          {false && totalCount > 1 && (
            <div className="flex items-center gap-2" role="tablist" aria-label="Testimonial navigation">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black ${
                    index === currentIndex
                      ? 'w-8 h-2 bg-black'
                      : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                  aria-current={index === currentIndex ? 'true' : 'false'}
                  role="tab"
                />
              ))}
            </div>
          )}

          {/* Featured Review Content */}
          <div className="text-center max-w-3xl mx-auto px-4" role="region" aria-live="polite">
            <div 
              key={currentIndex} 
              className="w-full"
            >
              {/* Review Text */}
              <p 
                className="text-base md:text-lg lg:text-xl text-gray-800 mb-2 md:mb-3 leading-relaxed font-normal"
                style={{
                  animation: 'slideInText 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {currentTestimonial.reviewText}
              </p>

              {/* Customer Name */}
              <div className="flex flex-col items-center gap-1">
                <p 
                  className="text-base md:text-lg font-normal not-italic text-gray-500 opacity-70"
                  style={{
                    animation: 'slideInText 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both',
                  }}
                >
                  – {currentTestimonial.customerName}
                </p>
                {currentTestimonial.instagramHandle && (
                  <Link
                    href={`https://instagram.com/${currentTestimonial.instagramHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 transition-colors group"
                    aria-label={`View ${currentTestimonial.customerName}'s Instagram`}
                    style={{
                      animation: 'slideInText 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both',
                    }}
                  >
                    <Instagram
                      className="w-4 h-4 md:w-5 md:h-5 text-gray-500"
                      style={{ opacity: 0.5 }}
                      aria-hidden="true"
                    />
                    <span className="relative text-sm md:text-base font-normal text-gray-700 opacity-90">
                      {currentTestimonial.instagramHandle.replace(/^@/, '')}
                      <span 
                        className="absolute bottom-0 left-0 w-0 h-[1px] bg-gray-700 group-hover:w-full" 
                        style={{ 
                          transition: 'width 500ms cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                      ></span>
                    </span>
                  </Link>
                )}

               
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* WhatsApp Icon (Fixed Bottom Right) */}
      {showWhatsApp && (
        <Link
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#20BA5A] rounded-full p-4 shadow-lg transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#25D366]"
          aria-label="Contact us on WhatsApp"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </Link>
      )}
    </section>
    </>
  )
}
