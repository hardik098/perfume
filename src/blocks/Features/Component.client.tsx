'use client'

import { Media } from '@/components/Media'
import type { FeaturesBlock as FeaturesBlockProps } from '@/payload-types'
import React from 'react'

export const FeaturesBlockClient: React.FC<
  FeaturesBlockProps & {
    id?: string
    className?: string
  }
> = ({ className, heading, features, backgroundColor = 'white' }) => {
  if (!features || features.length === 0) {
    return null
  }

  const bgColorMap: Record<string, string> = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    beige: 'bg-[#F5F1ED]',
  }
  const bgColorClass = bgColorMap[backgroundColor || 'white'] || 'bg-white'

  return (
    <section className={`relative py-8 md:py-12 px-6 md:px-4 ${bgColorClass} ${className || ''}`}>
      <div className="container mx-auto max-w-7xl">
        {/* Heading */}
        <h2 className="!text-base md:!text-2xl !font-medium !text-black uppercase !tracking-widest text-center mb-12 md:mb-16">
          {heading || 'WHY CHOOSE US?'}
        </h2>

        {/* Features Grid */}
        <div
          className={`grid gap-3 md:gap-5 lg:gap-6 ${
            features.length === 1
              ? 'grid-cols-1 md:grid-cols-1 max-w-md mx-auto'
              : features.length === 2
                ? 'grid-cols-2 md:grid-cols-2 max-w-5xl mx-auto'
                : features.length === 3
                  ? 'grid-cols-2 md:grid-cols-3'
                  : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {features.map((feature, index) => {
            const hasResponsiveIcons = feature.useResponsiveIcons && feature.mobileIcon
            const hasIcon = feature.icon && typeof feature.icon === 'object'

            return (
              <div
                key={index}
                className="flex flex-col items-center text-center"
              >
                {/* Icon */}
                <div 
                  className="w-14 h-14 md:w-14 md:h-14 flex items-center justify-center"
                  style={{
                    marginBottom: 0,
                    paddingBottom: 0,
                  } as React.CSSProperties}
                >
                  {hasIcon ? (
                    <>
                      {hasResponsiveIcons ? (
                        <>
                          {/* Desktop Icon */}
                          <div 
                            className="hidden md:flex w-full h-full items-center justify-center"
                            style={{ margin: 0, padding: 0 }}
                          >
                            <Media
                              resource={feature.icon || undefined}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          {/* Mobile Icon */}
                          <div 
                            className="flex md:hidden w-full h-full items-center justify-center"
                            style={{ margin: 0, padding: 0 }}
                          >
                            <Media
                              resource={feature.mobileIcon || undefined}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        </>
                      ) : (
                        <Media
                          resource={feature.icon || undefined}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-gray-400 text-xs">Icon</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h4 
                  className="!text-[11px] md:!text-md !font-medium !uppercase !tracking-wide !mt-[10px] md:!mt-4"
                  style={{
                    marginBottom: 0,
                    paddingTop: 0,
                    paddingBottom: 0,
                    lineHeight: '1',
                  } as React.CSSProperties}
                >
                  {feature.title}
                </h4>

                {/* Description */}
                <p className="!text-[10px] md:!text-xs lg:!text-base text-gray-600 leading-relaxed w-full max-w-none">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

