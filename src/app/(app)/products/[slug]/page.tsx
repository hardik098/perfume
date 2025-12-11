import type { Media, Product, Review } from '@/payload-types'
import type { GlobalSettings } from '@/types/GlobalSettings'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { FAQAccordion } from '@/components/product/FAQAccordion'
import { PerfumeNotes } from '@/components/product/PerfumeNotes'
import { ProductDetails } from '@/components/product/ProductDetails'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductInformation } from '@/components/product/ProductInformation'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { ReviewSection } from '@/components/product/ReviewSection'
import { Button } from '@/components/ui/button'
import { getGlobalSettings } from '@/utilities/getGlobalSettings'
import configPromise from '@payload-config'
import { ChevronLeftIcon } from 'lucide-react'
import { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  // Fetch global settings
  const globalSettings = await getGlobalSettings() as GlobalSettings | null

  // Fetch reviews for this product
  const payload = await getPayload({ config: configPromise })
  const reviews = await payload.find({
    collection: 'reviews',
    where: {
      product: { equals: product.id },
      approved: { equals: true },
    },
    sort: '-createdAt',
  })

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInUSD

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInUSD && acc && variant?.priceInUSD > acc) {
        return variant.priceInUSD
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'usd',
    },
    aggregateRating: product.averageRating ? {
      '@type': 'AggregateRating',
      ratingValue: product.averageRating,
      reviewCount: product.reviewCount || 0,
    } : undefined,
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []
  
  const bestPairedWith =
    product.bestPairedWith?.filter((product) => typeof product === 'object') ?? []
  
  const youMayAlsoLike =
    product.youMayAlsoLike?.filter((product) => typeof product === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      
      {/* Back Button */}
      <div className="container pt-8">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/products">
            <ChevronLeftIcon className="w-4 h-4 mr-2" />
            Back to Products
          </Link>
        </Button>
      </div>

      {/* Product Hero Section */}
      <div className="container pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Gallery */}
          <div>
            <Suspense
              fallback={
                <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden bg-gray-100 rounded-lg" />
              }
            >
              {Boolean(gallery?.length) && (
                <ProductGallery gallery={gallery} title={product.title} />
              )}
            </Suspense>
          </div>

          {/* Product Details */}
          <div>
            <ProductDetails product={product} globalSettings={globalSettings} />
          </div>
        </div>
      </div>

      {/* Product Information */}
      <div className="container pb-8">
        <ProductInformation
          keyBenefits={product.keyBenefits ?? undefined}
          howToUse={product.howToUse ?? undefined}
          ingredients={product.ingredients ?? undefined}
        />
      </div>

      {/* Perfume Notes */}
      {product.perfumeNotes && product.perfumeNotes.length > 0 && (
        <div className="container pb-8">
          <PerfumeNotes notes={product.perfumeNotes.map(note => ({
            ...note,
            description: note.description ?? undefined
          }))} />
        </div>
      )}

      {/* FAQ Section */}
      {product.faqs && product.faqs.length > 0 && (
        <div className="container pb-8">
          <FAQAccordion faqs={product.faqs} />
        </div>
      )}

      {/* Reviews Section */}
      <div className="container pb-8">
        <ReviewSection
          reviews={reviews.docs as Review[]}
          productId={product.id}
          averageRating={product.averageRating ?? undefined}
          reviewCount={product.reviewCount ?? undefined}
          globalSettings={globalSettings}
        />
      </div>

      {/* Related Products */}
      {globalSettings?.productPageSettings?.showBestPairedWith && bestPairedWith.length > 0 && (
        <div className="container pb-8">
          <RelatedProducts
            products={bestPairedWith as Product[]}
            title="Best Paired With"
            subtitle="Products that complement this fragrance"
          />
        </div>
      )}

      {globalSettings?.productPageSettings?.showYouMayAlsoLike && youMayAlsoLike.length > 0 && (
        <div className="container pb-8">
          <RelatedProducts
            products={youMayAlsoLike as Product[]}
            title="You May Also Like"
            subtitle="Other products you might enjoy"
          />
        </div>
      )}

      {globalSettings?.productPageSettings?.showRelatedProducts && relatedProducts.length > 0 && (
        <div className="container pb-8">
          <RelatedProducts
            products={relatedProducts as Product[]}
            title="Related Products"
            subtitle="Similar products you might like"
          />
        </div>
      )}

      {/* Custom Layout Blocks */}
      {product.layout?.length ? (
        <div className="container pb-8">
          <RenderBlocks blocks={product.layout} />
        </div>
      ) : null}
    </React.Fragment>
  )
}


const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    populate: {
      variants: {
        title: true,
        priceInUSD: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
