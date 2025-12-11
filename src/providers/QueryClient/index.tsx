'use client'

import { CACHE_DURATION, ENV, RETRY_CONFIG } from '@/lib/constants'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

interface QueryClientProviderProps {
  children: React.ReactNode
}

/**
 * Centralized React Query configuration
 * Provides consistent settings across the application
 */
const createQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Cache data for 5 minutes before considering it stale
        staleTime: CACHE_DURATION.MEDIUM,
        // Keep data in cache for 10 minutes after it becomes unused
        gcTime: CACHE_DURATION.LONG,
        // Retry logic with exponential backoff
        retry: (failureCount, error) => {
          // Don't retry on 4xx client errors
          if (error instanceof Error && 'status' in error && typeof error.status === 'number') {
            if (error.status >= 400 && error.status < 500) {
              return false
            }
          }
          // Retry up to 3 times for other errors
          return failureCount < RETRY_CONFIG.DEFAULT_RETRIES
        },
        // Don't refetch on window focus to prevent unnecessary requests
        refetchOnWindowFocus: false,
        // Refetch on reconnect to ensure data freshness
        refetchOnReconnect: true,
        // Retry delay with exponential backoff
        retryDelay: (attemptIndex) => Math.min(RETRY_CONFIG.RETRY_DELAY * 2 ** attemptIndex, RETRY_CONFIG.MAX_RETRY_DELAY),
      },
      mutations: {
        // Retry mutations once on failure
        retry: 1,
        // Retry delay for mutations
        retryDelay: RETRY_CONFIG.RETRY_DELAY,
      },
    },
  })
}

/**
 * Global query client instance
 * Singleton pattern to ensure consistency
 */
let globalQueryClient: QueryClient | null = null

/**
 * Get or create the global query client
 */
export const getQueryClient = (): QueryClient => {
  if (!globalQueryClient) {
    globalQueryClient = createQueryClient()
  }
  return globalQueryClient
}

/**
 * Reset the global query client (useful for testing)
 */
export const resetQueryClient = (): void => {
  globalQueryClient = null
}

/**
 * QueryClient Provider Component
 * Wraps the app with React Query functionality
 */
export const QueryClientProviderWrapper = ({ children }: QueryClientProviderProps) => {
  const [queryClient] = useState(() => getQueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {ENV.IS_DEVELOPMENT && (
        <ReactQueryDevtools 
          initialIsOpen={false}
        />
      )}
    </QueryClientProvider>
  )
}

