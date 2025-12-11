import type { StaticImageData } from 'next/image'

import { RichText } from '@/components/RichText'
import type { MediaBlock as MediaBlockProps } from '@/payload-types'
import { cn } from '@/utilities/cn'
import React from 'react'

import { Media } from '../../components/Media'

export const MediaBlock: React.FC<
  MediaBlockProps & {
    id?: string | number
    breakout?: boolean
    captionClassName?: string
    className?: string
    enableGutter?: boolean
    imgClassName?: string
    staticImage?: StaticImageData
    disableInnerContainer?: boolean
  }
> = (props) => {
  const {
    captionClassName,
    className,
    // enableGutter = true,
    imgClassName,
    media,
    mobileMedia,
    useResponsiveImages,
    altText,
    staticImage,
    disableInnerContainer,
  } = props

  // Determine which media to use for caption
  let caption
  if (media && typeof media === 'object') {
    caption = media.caption
  }

  return (
    <div
      className={cn(
        'w-full', // Ensure full width
        className,
      )}
    >
      {useResponsiveImages && mobileMedia ? (
        <>
          {/* Desktop Image */}
          <div className="hidden md:block w-full">
            <Media
              imgClassName={cn('w-full h-auto', imgClassName)} // Remove border/rounded, ensure full width
              resource={media || undefined}
              alt={altText || undefined}
            />
          </div>
          {/* Mobile Image */}
          <div className="block md:hidden w-full">
            <Media
              imgClassName={cn('w-full h-auto', imgClassName)} // Remove border/rounded, ensure full width
              resource={mobileMedia || undefined}
              alt={altText || undefined}
            />
          </div>
        </>
      ) : (
        <Media
          imgClassName={cn('w-full h-auto', imgClassName)} // Remove border/rounded, ensure full width
          resource={media || undefined}
          src={staticImage}
          alt={altText || undefined}
        />
      )}
      {caption && (
        <div
          className={cn(
            'mt-6',
            {
              container: !disableInnerContainer,
            },
            captionClassName,
          )}
        >
          <RichText data={caption} enableGutter={false} />
        </div>
      )}
    </div>
  )
}