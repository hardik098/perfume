'use client'

import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ProductGridItem } from '@/components/ProductGridItem'
import { ShopFilters } from '@/components/Shop/ShopFilters'
import { ShopHeader } from '@/components/Shop/ShopHeader'
import { ShopPagination } from '@/components/Shop/ShopPagination'
import { ShopSort } from '@/components/Shop/ShopSort'
import { useCategory } from '@/hooks/useCategory'
import { useCategoryProducts } from '@/hooks/useCategoryProducts'
import { notFound } from 'next/navigation'
import { useEffect, useState } from 'react'

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  params: Promise<{ category: string }>
  searchParams: Promise<SearchParams>
}

export default function CategoryPage({ params, searchParams }: Props) {
  const [categorySlug, setCategorySlug] = useState<string>('')
  const [searchParamsData, setSearchParamsData] = useState<SearchParams>({})

  // Resolve params and searchParams
  useEffect(() => {
    const resolveParams = async () => {
      const resolvedParams = await params
      const resolvedSearchParams = await searchParams
      setCategorySlug(resolvedParams.category)
      setSearchParamsData(resolvedSearchParams)
    }
    resolveParams()
  }, [params, searchParams])

  const { sort, productType, gender, page = 1 } = searchParamsData

  // Fetch category data
  const { category, isLoading: categoryLoading, isError: categoryError } = useCategory({
    slug: categorySlug,
    enabled: !!categorySlug,
  })

  // Fetch products data
  const {
    products,
    totalDocs,
    totalPages,
    isLoading: productsLoading,
    isError: productsError,
  } = useCategoryProducts({
    categoryId: category?.id || '',
    page: Number(page),
    sort: sort as string,
    productType: productType as string,
    gender: gender as string,
    enabled: !!category?.id,
  })

  // Handle category not found
  if (categorySlug && !categoryLoading && !category) {
    notFound()
  }

  // Loading states
  if (categoryLoading || productsLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  // Error states
  if (categoryError || productsError) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h2>
          <p className="text-gray-500">Please try refreshing the page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Shop Header */}
      <ShopHeader 
        title={category?.title || ''} 
        description={category?.description || undefined}
        productCount={totalDocs || 0}
      />
      
      {/* Filter and Sort Bar */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <ShopFilters />
          <ShopSort />
        </div>
        
        {/* Product Grid */}
        {products && products.length > 0 ? (
          <>
            {/* Mobile: Horizontal scrollable, Desktop: Grid */}
            <div className="overflow-x-auto sm:overflow-x-visible -mx-4 sm:mx-0 px-4 sm:px-0 mb-8">
              <div className="flex sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="min-w-[240px] sm:min-w-0 w-[240px] sm:w-auto">
                    <ProductGridItem product={product} />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Pagination */}
            <ShopPagination 
              currentPage={Number(page)}
              totalPages={totalPages || 1}
            />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found in this category. Please try different filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}
