import { httpRequest } from '@/lib/http-client'
import type { Category, Product } from '@/payload-types'

export interface PaginatedResponse<TDoc> {
  docs: TDoc[]
  totalDocs: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
  page?: number
  limit?: number
}

export const sdk = {
  categories: {
    getBySlug: (slug: string, signal?: AbortSignal) =>
      httpRequest<{ doc: Category | null }>({
        path: '/api/categories/by-slug',
        query: { slug },
        signal,
      }),
  },

  products: {
    getByCategory: (
      params: {
        categoryId: string
        page?: number
        sort?: string
        productType?: string
        gender?: string
      },
      signal?: AbortSignal,
    ) =>
      httpRequest<PaginatedResponse<Product>>({
        path: '/api/products/by-category',
        query: {
          categoryId: params.categoryId,
          page: params.page ?? 1,
          ...(params.sort ? { sort: params.sort } : {}),
          ...(params.productType ? { productType: params.productType } : {}),
          ...(params.gender ? { gender: params.gender } : {}),
        },
        signal,
      }),
  },
}

export type Sdk = typeof sdk


