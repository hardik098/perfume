/**
 * Centralized Query Keys System
 * Prevents key conflicts and provides type safety
 */

export const queryKeys = {
  // Category related queries
  categories: {
    all: ['categories'] as const,
    bySlug: (slug: string) => ['categories', 'slug', slug] as const,
    list: (filters?: Record<string, unknown>) => ['categories', 'list', filters] as const,
  },

  // Product related queries
  products: {
    all: ['products'] as const,
    byId: (id: string) => ['products', 'id', id] as const,
    bySlug: (slug: string) => ['products', 'slug', slug] as const,
    byCategory: (categoryId: string, filters?: Record<string, unknown>) => 
      ['products', 'category', categoryId, filters] as const,
    list: (filters?: Record<string, unknown>) => ['products', 'list', filters] as const,
    featured: () => ['products', 'featured'] as const,
    recentlyViewed: (userId?: string) => ['products', 'recently-viewed', userId] as const,
  },

  // User related queries
  users: {
    all: ['users'] as const,
    me: () => ['users', 'me'] as const,
    profile: (userId: string) => ['users', 'profile', userId] as const,
    addresses: (userId: string) => ['users', 'addresses', userId] as const,
    orders: (userId: string, filters?: Record<string, unknown>) => 
      ['users', 'orders', userId, filters] as const,
    wishlist: (userId: string) => ['users', 'wishlist', userId] as const,
  },

  // Cart related queries
  carts: {
    all: ['carts'] as const,
    byUser: (userId: string) => ['carts', 'user', userId] as const,
    current: () => ['carts', 'current'] as const,
  },

  // Media related queries
  media: {
    all: ['media'] as const,
    byId: (id: string) => ['media', 'id', id] as const,
    bySlug: (slug: string) => ['media', 'slug', slug] as const,
  },

  // Global settings
  globalSettings: {
    all: ['global-settings'] as const,
    header: () => ['global-settings', 'header'] as const,
    footer: () => ['global-settings', 'footer'] as const,
  },

  // Reviews
  reviews: {
    all: ['reviews'] as const,
    byProduct: (productId: string, filters?: Record<string, unknown>) => 
      ['reviews', 'product', productId, filters] as const,
    byUser: (userId: string) => ['reviews', 'user', userId] as const,
  },

  // Admin Analytics
  adminAnalytics: {
    all: ['admin-analytics'] as const,
    byPeriod: (period: string) => ['admin-analytics', period] as const,
  },
} as const

/**
 * Helper function to create query keys with consistent structure
 */
export const createQueryKey = (baseKey: readonly string[], ...additionalKeys: unknown[]) => {
  return [...baseKey, ...additionalKeys] as const
}

/**
 * Type for all possible query keys
 */
export type QueryKey = typeof queryKeys[keyof typeof queryKeys][keyof typeof queryKeys[keyof typeof queryKeys]]
