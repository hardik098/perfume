import { ProductGridItem } from '@/components/ProductGridItem'
import { Button } from '@/components/ui/button'
import type { NewArrivalsBlock as NewArrivalsBlockProps } from '@/payload-types'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

export async function NewArrivalsBlock({
  title = 'NEW ARRIVALS',
  subtitle = 'Discover our latest collection',
  limit = 8,
  populateBy = 'badge',
  selectedProducts,
}: NewArrivalsBlockProps) {
  const payload = await getPayload({ config: configPromise })

  let products

  if (populateBy === 'selection' && selectedProducts && Array.isArray(selectedProducts)) {
    const productIds = selectedProducts
      .map((p) => (typeof p === 'object' && p !== null ? p.id : p))
      .filter(Boolean)

    if (productIds.length > 0) {
      products = await payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        limit: limit || 8,
        where: {
          and: [
            {
              _status: {
                equals: 'published',
              },
            },
            {
              id: {
                in: productIds,
              },
            },
          ],
        },
        sort: '-createdAt',
        select: {
          title: true,
          slug: true,
          gallery: true,
          categories: true,
          priceInUSD: true,
          originalPrice: true,
          productType: true,
          gender: true,
          occasions: true,
          productCollection: true,
          badges: true,
          averageRating: true,
          reviewCount: true,
        },
      })
    } else {
      products = { docs: [] }
    }
  } else if (populateBy === 'badge') {
    products = await payload.find({
      collection: 'products',
      draft: false,
      overrideAccess: false,
      limit: limit || 8,
      where: {
        and: [
          {
            _status: {
              equals: 'published',
            },
          },
          {
            'badges.type': {
              equals: 'new',
            },
          },
        ],
      },
      sort: '-createdAt',
      select: {
        title: true,
        slug: true,
        gallery: true,
        categories: true,
        priceInUSD: true,
        originalPrice: true,
        productType: true,
        gender: true,
        occasions: true,
        productCollection: true,
        badges: true,
        averageRating: true,
        reviewCount: true,
      },
    })

    if (!products.docs || products.docs.length === 0) {
      products = await payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        limit: limit || 8,
        where: {
          _status: {
            equals: 'published',
          },
        },
        sort: '-createdAt',
        select: {
          title: true,
          slug: true,
          gallery: true,
          categories: true,
          priceInUSD: true,
          originalPrice: true,
          productType: true,
          gender: true,
          occasions: true,
          productCollection: true,
          badges: true,
          averageRating: true,
          reviewCount: true,
        },
      })
    }
  } else {
    products = await payload.find({
      collection: 'products',
      draft: false,
      overrideAccess: false,
      limit: limit || 8,
      where: {
        _status: {
          equals: 'published',
        },
      },
      sort: '-createdAt',
      select: {
        title: true,
        slug: true,
        gallery: true,
        categories: true,
        priceInUSD: true,
        originalPrice: true,
        productType: true,
        gender: true,
        occasions: true,
        productCollection: true,
        badges: true,
        averageRating: true,
        reviewCount: true,
      },
    })
  }

  if (!products.docs || products.docs.length === 0) {
    return null
  }

  return (
    <section className="py-16 bg-gray-50 border-t border-gray-100">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wide mb-2">
            {title}
          </h2>
          <div className="w-16 h-1 bg-black mx-auto mb-4" />
          {subtitle && (
            <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
          )}
        </div>

        {/* Mobile: Horizontal scrollable, Desktop: Grid */}
        <div className="overflow-x-auto sm:overflow-x-visible -mx-4 sm:mx-0 px-4 sm:px-0">
          <div className="flex sm:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.docs.map((product) => (
              <div key={product.id} className="min-w-[240px] sm:min-w-0 w-[240px] sm:w-auto">
                <ProductGridItem product={product} />
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-10">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-black text-black hover:bg-black hover:text-white"
          >
            <Link href="/products" className="uppercase tracking-wide font-semibold">
              VIEW MORE
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

