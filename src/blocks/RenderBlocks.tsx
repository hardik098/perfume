import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { BannerBlock } from '@/blocks/Banner/Component'
import { BestsellersBlock } from '@/blocks/Bestsellers/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CarouselBlock } from '@/blocks/Carousel/Component'
import { ClientBlockWrapper } from '@/blocks/ClientBlockWrapper'
import { ContentBlock } from '@/blocks/Content/Component'
import { FeaturedCategoriesBlock } from '@/blocks/FeaturedCategories/Component'
import { FeaturesBlock } from '@/blocks/Features/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { HeroSliderBlock } from '@/blocks/HeroSlider/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { NewArrivalsBlock } from '@/blocks/NewArrivals/Component'
import { PromoBannerBlock } from '@/blocks/PromoBanner/Component'
import { TestimonialsBlock } from '@/blocks/Testimonials/Component'
import { ThreeItemGridBlock } from '@/blocks/ThreeItemGrid/Component'
import { toKebabCase } from '@/utilities/toKebabCase'
import React, { Fragment } from 'react'

import type { Page } from '../payload-types'

type BlockComponent = React.FC<{ id?: string; [key: string]: unknown }> | ((
  props: Record<string, unknown>,
) => Promise<React.ReactElement>)

// Client components that need to be wrapped
const clientComponents = new Set(['heroSlider', 'promoBanner', 'formBlock', 'testimonials', 'features'])

const blockComponents: Record<string, BlockComponent> = {
  archive: ArchiveBlock as unknown as BlockComponent,
  banner: BannerBlock as unknown as BlockComponent,
  carousel: CarouselBlock as unknown as BlockComponent,
  content: ContentBlock as unknown as BlockComponent,
  cta: CallToActionBlock as unknown as BlockComponent,
  formBlock: FormBlock as unknown as BlockComponent,
  mediaBlock: MediaBlock as unknown as BlockComponent,
  threeItemGrid: ThreeItemGridBlock as unknown as BlockComponent,
  heroSlider: HeroSliderBlock as unknown as BlockComponent,
  bestsellers: BestsellersBlock as unknown as BlockComponent,
  newArrivals: NewArrivalsBlock as unknown as BlockComponent,
  featuredCategories: FeaturedCategoriesBlock as unknown as BlockComponent,
  promoBanner: PromoBannerBlock as unknown as BlockComponent,
  testimonials: TestimonialsBlock as unknown as BlockComponent,
  features: FeaturesBlock as unknown as BlockComponent,
}

export const RenderBlocks = async ({
  blocks,
}: {
  blocks: Page['layout']
}): Promise<React.ReactElement> => {
  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    const renderedBlocks = await Promise.all(
      blocks.map(async (block, index) => {
        const { blockName, blockType } = block

        if (blockType && blockType in blockComponents) {
          const Block = blockComponents[blockType]
          const isClientComponent = clientComponents.has(blockType)

          if (Block) {
            const blockProps = {
              id: toKebabCase(blockName!),
              ...(block as unknown as Record<string, unknown>),
            }
            
            // PromoBanner should not have margin wrapper
            const shouldWrapWithMargin = (blockType as string) !== 'promoBanner'
            const wrapperClassName = shouldWrapWithMargin ? 'my-16' : ''
            
            // Handle client components differently
            if (isClientComponent) {
              const content = (
                <ClientBlockWrapper component={Block as React.ComponentType<Record<string, unknown>>} props={blockProps} />
              )
              return shouldWrapWithMargin ? (
                <div className={wrapperClassName} key={index}>
                  {content}
                </div>
              ) : (
                <React.Fragment key={index}>{content}</React.Fragment>
              )
            }

            // Handle server components (sync and async)
            try {
              const result = Block(blockProps)
              if (result instanceof Promise) {
                const awaitedResult = await result
                // Check if the result is a valid React element
                if (React.isValidElement(awaitedResult)) {
                  return shouldWrapWithMargin ? (
                    <div className={wrapperClassName} key={index}>
                      {awaitedResult}
                    </div>
                  ) : (
                    <React.Fragment key={index}>{awaitedResult}</React.Fragment>
                  )
                }
              } else {
                // Check if the result is a valid React element
                if (React.isValidElement(result)) {
                  return shouldWrapWithMargin ? (
                    <div className={wrapperClassName} key={index}>
                      {result}
                    </div>
                  ) : (
                    <React.Fragment key={index}>{result}</React.Fragment>
                  )
                }
              }
            } catch (error) {
              console.error(`Error rendering block ${blockType}:`, error)
              return null
            }

            return null
          }
        }
        return null
      }),
    )

    const filteredBlocks = renderedBlocks.filter((block) => block !== null) as React.ReactElement[]

    return <Fragment>{filteredBlocks}</Fragment>
  }

  return <Fragment />
}
