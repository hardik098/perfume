import { CACHE_DURATION, QUERY_KEYS } from '@/lib/constants'
import { sdk } from '@/lib/sdk-client'
import type { Category } from '@/payload-types'
import { useQuery } from '@tanstack/react-query'

interface UseCategoryParams {
  slug: string
  enabled?: boolean
}

interface UseCategoryResult {
  category: Category | null
  isLoading: boolean
  isError: boolean
  error: Error | null
  refetch: () => void
}

export const useCategory = ({ slug, enabled = true }: UseCategoryParams): UseCategoryResult => {
  const {
    data: categoryResult,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.CATEGORY_BY_SLUG(slug),
    queryFn: ({ signal }) => sdk.categories.getBySlug(slug, signal),
    enabled: enabled && !!slug,
    staleTime: CACHE_DURATION.MEDIUM,
    gcTime: CACHE_DURATION.LONG,
  })

  return {
    category: categoryResult?.doc || null,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  }
}
