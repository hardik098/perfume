import { ProductGridItem } from '@/components/ProductGridItem'
import { ShopFilters } from '@/components/Shop/ShopFilters'
import { ShopHeader } from '@/components/Shop/ShopHeader'
import { ShopPagination } from '@/components/Shop/ShopPagination'
import { ShopSort } from '@/components/Shop/ShopSort'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const metadata = {
  description: 'Browse all products in the store.',
  title: 'Products',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ProductsPage({ searchParams }: Props) {
  const { q: searchValue, sort, category, productType, gender, page = 1 } = await searchParams
  const payload = await getPayload({ config: configPromise })

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    limit: 12,
    page: Number(page),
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
    ...(sort ? { sort } : { sort: 'title' }),
    ...(searchValue || category || productType || gender
      ? {
          where: {
            and: [
              {
                _status: {
                  equals: 'published',
                },
              },
              ...(searchValue
                ? [
                    {
                      or: [
                        {
                          title: {
                            like: searchValue,
                          },
                        },
                        {
                          description: {
                            like: searchValue,
                          },
                        },
                      ],
                    },
                  ]
                : []),
              ...(category
                ? [
                    {
                      categories: {
                        contains: category,
                      },
                    },
                  ]
                : []),
              ...(productType
                ? [
                    {
                      productType: {
                        equals: productType,
                      },
                    },
                  ]
                : []),
              ...(gender
                ? [
                    {
                      gender: {
                        equals: gender,
                      },
                    },
                  ]
                : []),
            ],
          },
        }
      : {}),
  })

  return (
    <div className="min-h-screen bg-white">
      {/* Products Header */}
      <ShopHeader 
        title="All Products" 
        productCount={products.totalDocs || 0}
      />
      
      {/* Filter and Sort Bar */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <ShopFilters />
          <ShopSort />
        </div>
        
        {/* Product Grid */}
        {products?.docs.length > 0 ? (
          <>
            {/* Mobile: Horizontal scrollable, Desktop: Grid */}
            <div className="overflow-x-auto sm:overflow-x-visible -mx-4 sm:mx-0 px-4 sm:px-0 mb-8">
              <div className="flex sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.docs.map((product) => (
                  <div key={product.id} className="min-w-[240px] sm:min-w-0 w-[240px] sm:w-auto">
                    <ProductGridItem product={product} />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Pagination */}
            <ShopPagination 
              currentPage={Number(page)}
              totalPages={products.totalPages || 1}
            />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found. Please try different filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}
