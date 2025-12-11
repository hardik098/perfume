import { CACHE_DURATION, QUERY_KEYS } from '@/lib/constants'
import { sdk } from '@/lib/sdk-client'
import type { Product } from '@/payload-types'
import { useQuery } from '@tanstack/react-query'

interface UseCategoryProductsParams {
  categoryId: string
  page?: number
  sort?: string
  productType?: string
  gender?: string
  enabled?: boolean
}

interface UseCategoryProductsResult {
  products: Product[]
  totalDocs: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
  isLoading: boolean
  isError: boolean
  error: Error | null
  refetch: () => void
}

export const useCategoryProducts = ({
  categoryId,
  page = 1,
  sort,
  productType,
  gender,
  enabled = true,
}: UseCategoryProductsParams): UseCategoryProductsResult => {
  const {
    data: productsResult,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.PRODUCTS_BY_CATEGORY(categoryId, { page, sort, productType, gender }),
    queryFn: ({ signal }) =>
      sdk.products.getByCategory({ categoryId, page, sort, productType, gender }, signal),
    enabled: enabled && !!categoryId,
    staleTime: CACHE_DURATION.SHORT,
    gcTime: CACHE_DURATION.MEDIUM,
  })

  return {
    products: (productsResult?.docs as Product[]) || [],
    totalDocs: (productsResult?.totalDocs as number) || 0,
    totalPages: (productsResult?.totalPages as number) || 1,
    hasNextPage: (productsResult?.hasNextPage as boolean) || false,
    hasPrevPage: (productsResult?.hasPrevPage as boolean) || false,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  }
}
