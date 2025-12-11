# Frontend API Integration Guide

This guide explains how to implement new APIs in the frontend using our centralized React Query system with TanStack Query.

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Using Generated Queries](#using-generated-queries)
4. [Using Centralized Mutations](#using-centralized-mutations)
5. [Creating New Mutations](#creating-new-mutations)
6. [Custom Endpoints](#custom-endpoints)
7. [Best Practices](#best-practices)
8. [Examples](#examples)
9. [Troubleshooting](#troubleshooting)

---

## Overview

Our frontend uses a **centralized API system** built on:
- **TanStack Query (React Query)** for data fetching and state management
- **Orval** for generating type-safe React Query hooks from OpenAPI specs
- **Centralized mutations** in `src/lib/mutations.ts` for consistent API calls
- **Centralized query keys** in `src/lib/query-keys.ts` for cache management

### Key Principles

1. **Always use centralized mutations** - Don't use `fetch` directly
2. **Automatic cache invalidation** - Queries update automatically after mutations
3. **Type safety** - All APIs are fully typed via generated SDK
4. **Consistent error handling** - Toast notifications and error states
5. **Single source of truth** - All API logic in one place

### ✅ All Components Migrated

All user-facing components have been migrated to use centralized mutations and queries:

**Mutations:**
- `src/blocks/Form/Component.tsx` - Uses `useSubmitForm` from `@/lib/mutations`
- `src/components/forms/AccountForm/index.tsx` - Uses `useUpdateUser` from `@/lib/mutations`
- `src/components/product/ReviewSection.tsx` - Uses `useCreateReview` from `@/lib/mutations`
- `src/components/forms/EditProfileForm.tsx` - Uses `useUpdateProfile` from `@/lib/mutations`
- `src/components/forms/ChangePasswordForm.tsx` - Uses `useChangePassword` from `@/lib/mutations`
- `src/components/forms/CreateAccountForm/index.tsx` - Uses `useCreateUser` from `@/lib/mutations`
- `src/components/forms/ForgotPasswordForm/index.tsx` - Uses `useForgotPassword` from `@/lib/mutations`

**Queries:**
- `src/components/AccountNav/index.tsx` - Uses `useAccountCounts` hook for count endpoints

**Hooks:**
- `src/hooks/useProductStats.ts` - Uses `useUpdateProductStats` from `@/lib/mutations`

**Note:** When creating new API integrations, always use the centralized mutations system from `@/lib/mutations`.

---

## Architecture

### File Structure

```
src/
├── lib/
│   ├── mutations.ts          # Centralized mutations (you'll use this most)
│   ├── query-keys.ts         # Query key management
│   ├── http-client.ts        # HTTP client wrapper
│   └── sdk-client.ts         # Custom SDK wrapper
├── sdk/
│   └── index.ts              # Auto-generated React Query hooks (DO NOT EDIT)
├── hooks/
│   └── useCategory.ts        # Custom query hooks
└── components/
    └── ...                   # Your components
```

### Data Flow

```
Component → Centralized Mutation/Query → Generated SDK Hook → HTTP Client → API
                 ↓
          Cache Invalidation
                 ↓
          UI Auto-updates
```

---

## Using Generated Queries

### Step 1: Check Available Query Hooks

All query hooks are generated from the OpenAPI spec in `src/sdk/index.ts`. They follow this pattern:

- `useGetApi[Resource]` - Get a list
- `useGetApi[Resource]Id` - Get by ID
- `useGetApi[Resource]BySlug` - Get by slug

**Example:**
```typescript
// Available in src/sdk/index.ts (auto-generated)
useGetApiUsers()              // List users
useGetApiUsersId(id)          // Get user by ID
useGetApiCategoriesBySlug()   // Get category by slug
useGetApiProductsByCategory() // Get products by category
```

### Step 2: Use in Your Component

```typescript
'use client'

import { useGetApiProductsByCategory } from '@/sdk'

export const ProductList = ({ categoryId }: { categoryId: string }) => {
  const { data, isLoading, isError, error } = useGetApiProductsByCategory(
    { categoryId, page: 1 },
    {
      query: {
        enabled: !!categoryId, // Only fetch if categoryId exists
        staleTime: 5 * 60 * 1000, // Cache for 5 minutes
      }
    }
  )

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Error: {error.message}</div>

  const products = data?.data?.docs || []
  const totalPages = data?.data?.totalPages || 0

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>{product.title}</div>
      ))}
    </div>
  )
}
```

### Step 3: Create Custom Query Hooks (Optional)

For reusable query logic, create custom hooks:

```typescript
// src/hooks/useCategoryProducts.ts
import { useGetApiProductsByCategory } from '@/sdk'
import { CACHE_DURATION } from '@/lib/constants'

export const useCategoryProducts = (categoryId: string, page = 1) => {
  return useGetApiProductsByCategory(
    { categoryId, page },
    {
      query: {
        enabled: !!categoryId,
        staleTime: CACHE_DURATION.MEDIUM,
      }
    }
  )
}
```

---

## Using Centralized Mutations

### Step 1: Import from Mutations

All mutations are available in `src/lib/mutations.ts`:

```typescript
import {
  useCreateReview,
  useUpdateProfile,
  useChangePassword,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSubmitForm,
} from '@/lib/mutations'
```

### Step 2: Use in Your Component

```typescript
'use client'

import { useCreateReview } from '@/lib/mutations'
import { useState } from 'react'

export const ReviewForm = ({ productId }: { productId: string }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    rating: 0,
    reviewText: ''
  })

  // Use centralized mutation
  const { mutate: createReview, isPending, isError } = useCreateReview({
    onSuccess: () => {
      // This runs after successful mutation
      alert('Review submitted successfully!')
      // Form automatically resets, cache invalidates
    },
    onError: (error) => {
      // This runs on error (toast already shown automatically)
      console.error('Review submission failed:', error)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createReview({
      productId,
      ...formData,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  )
}
```

### Available Mutation Hooks

| Hook | Purpose | Data Format |
|------|---------|-------------|
| `useCreateReview` | Create product review | `{ productId, customerName, customerEmail, rating, reviewText }` |
| `useUpdateProfile` | Update user profile | `{ data: { firstName, lastName, contactNumber?, birthdate?, gender? } }` |
| `useChangePassword` | Change user password | `{ currentPassword, newPassword }` |
| `useCreateAddress` | Create address | `{ data: Address }` |
| `useUpdateAddress` | Update address | `{ id: string, data: Address }` |
| `useDeleteAddress` | Delete address | `id: string` |
| `useSubmitForm` | Submit form | `{ data: FormSubmission }` |

---

## Creating New Mutations

When you need to add a new mutation that's not yet in `src/lib/mutations.ts`:

### Step 1: Check if Generated Hook Exists

First, check `src/sdk/index.ts` for generated hooks. Look for patterns like:
- `usePostApi[Resource]` - Create
- `usePatchApi[Resource]Id` - Update
- `useDeleteApi[Resource]Id` - Delete

**Example:**
```typescript
// Generated hook exists:
usePostApiWishlists()        // Add to wishlist
useDeleteApiWishlistsId(id)  // Remove from wishlist
```

### Step 2: Add to Centralized Mutations

Add your mutation to `src/lib/mutations.ts`:

```typescript
// src/lib/mutations.ts

import {
  usePostApiWishlists,
  useDeleteApiWishlistsId,
} from '@/sdk'

// ============================================================================
// WISHLIST MUTATIONS
// ============================================================================

export interface AddToWishlistData {
  product: string  // Product ID
}

export interface UseWishlistMutationsOptions {
  onSuccess?: () => void
  onError?: (error: Error) => void
}

/**
 * Add product to wishlist
 */
export const useAddToWishlist = (options?: UseWishlistMutationsOptions) => {
  const queryClient = useQueryClient()

  return usePostApiWishlists({
    mutation: {
      onSuccess: async () => {
        // Invalidate wishlist queries
        await queryClient.invalidateQueries({
          queryKey: queryKeys.users.wishlist('current-user-id'), // You'll need user ID
        })
        toast.success('Added to wishlist')
        options?.onSuccess?.()
      },
      onError: (error: Error) => {
        toast.error('Failed to add to wishlist')
        options?.onError?.(error)
      },
    },
  })
}

/**
 * Remove product from wishlist
 */
export const useRemoveFromWishlist = (options?: UseWishlistMutationsOptions) => {
  const queryClient = useQueryClient()

  return useDeleteApiWishlistsId({
    mutation: {
      onSuccess: async () => {
        // Invalidate wishlist queries
        await queryClient.invalidateQueries({
          queryKey: queryKeys.users.wishlist('current-user-id'),
        })
        toast.success('Removed from wishlist')
        options?.onSuccess?.()
      },
      onError: (error: Error) => {
        toast.error('Failed to remove from wishlist')
        options?.onError?.(error)
      },
    },
  })
}
```

### Step 3: Use in Your Component

```typescript
import { useAddToWishlist } from '@/lib/mutations'

export const ProductCard = ({ productId }: { productId: string }) => {
  const { mutate: addToWishlist, isPending } = useAddToWishlist({
    onSuccess: () => {
      console.log('Product added to wishlist!')
    },
  })

  return (
    <button 
      onClick={() => addToWishlist({ data: { product: productId } })}
      disabled={isPending}
    >
      {isPending ? 'Adding...' : 'Add to Wishlist'}
    </button>
  )
}
```

---

## Custom Endpoints

If you have a custom API endpoint that's **not** in the OpenAPI spec (and therefore not in the SDK):

### Step 1: Create Mutation Using httpRequest

```typescript
// src/lib/mutations.ts

import { httpRequest } from '@/lib/http-client'

export interface CustomEndpointData {
  // Define your data structure
  field1: string
  field2: number
}

export interface UseCustomEndpointOptions {
  onSuccess?: () => void
  onError?: (error: Error) => void
}

/**
 * Call custom endpoint
 * Custom endpoint: POST /api/custom-endpoint
 */
export const useCustomEndpoint = (options?: UseCustomEndpointOptions) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CustomEndpointData) => {
      return httpRequest<{ message: string }>({
        method: 'POST',
        path: '/api/custom-endpoint',
        body: data,
      })
    },
    onSuccess: async () => {
      // Invalidate related queries
      await queryClient.invalidateQueries({
        queryKey: ['related-queries'],
      })
      toast.success('Operation completed successfully')
      options?.onSuccess?.()
    },
    onError: (error: Error) => {
      toast.error('Operation failed')
      options?.onError?.(error)
    },
  })
}
```

### Step 2: Use in Component

```typescript
import { useCustomEndpoint } from '@/lib/mutations'

export const MyComponent = () => {
  const { mutate, isPending } = useCustomEndpoint({
    onSuccess: () => {
      console.log('Success!')
    },
  })

  return (
    <button onClick={() => mutate({ field1: 'value', field2: 123 })}>
      Submit
    </button>
  )
}
```

---

## Best Practices

### ✅ DO

1. **Always use centralized mutations** from `src/lib/mutations.ts`
2. **Use generated query hooks** from `@/sdk` when available
3. **Invalidate related queries** in `onSuccess` callbacks
4. **Handle loading states** with `isPending` or `isLoading`
5. **Type your data** using TypeScript interfaces
6. **Use query keys** from `queryKeys` for cache invalidation

```typescript
// ✅ Good
import { useCreateReview } from '@/lib/mutations'
const { mutate, isPending } = useCreateReview()
```

### ❌ DON'T

1. **Don't use `fetch` directly** in components
2. **Don't edit `src/sdk/index.ts`** (it's auto-generated)
3. **Don't create mutations in components** - add to `mutations.ts`
4. **Don't forget cache invalidation** after mutations
5. **Don't ignore error handling** - always handle errors

```typescript
// ❌ Bad
const response = await fetch('/api/reviews', {
  method: 'POST',
  body: JSON.stringify(data),
})

// ✅ Good
import { useCreateReview } from '@/lib/mutations'
const { mutate } = useCreateReview()
mutate(data)
```

### Query Invalidation Pattern

Always invalidate related queries after mutations:

```typescript
onSuccess: async () => {
  // Invalidate specific queries
  await queryClient.invalidateQueries({
    queryKey: queryKeys.reviews.byProduct(productId),
  })
  
  // Or invalidate all queries of a type
  await queryClient.invalidateQueries({
    queryKey: queryKeys.reviews.all,
  })
}
```

---

## Examples

### Example 1: Create Review (Complete)

```typescript
'use client'

import { useCreateReview } from '@/lib/mutations'
import { useState } from 'react'

export const ReviewForm = ({ productId }: { productId: string }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    rating: 0,
    reviewText: ''
  })

  const { mutate: createReview, isPending } = useCreateReview({
    onSuccess: () => {
      // Success toast is shown automatically
      // Cache is invalidated automatically
      // Reset form
      setFormData({
        customerName: '',
        customerEmail: '',
        rating: 0,
        reviewText: ''
      })
    },
    onError: (error) => {
      // Error toast is shown automatically
      console.error('Failed:', error)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate
    if (!formData.customerName || !formData.customerEmail || !formData.rating) {
      alert('Please fill all required fields')
      return
    }

    // Submit
    createReview({
      productId,
      ...formData,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        value={formData.customerName}
        onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
        placeholder="Your name"
        required
      />
      <input
        type="email"
        value={formData.customerEmail}
        onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
        placeholder="Your email"
        required
      />
      <select
        value={formData.rating}
        onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
        required
      >
        <option value={0}>Select rating</option>
        {[1, 2, 3, 4, 5].map(rating => (
          <option key={rating} value={rating}>{rating}</option>
        ))}
      </select>
      <textarea
        value={formData.reviewText}
        onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
        placeholder="Your review"
        required
      />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  )
}
```

### Example 2: Update Profile

```typescript
'use client'

import { useUpdateProfile } from '@/lib/mutations'
import { useState } from 'react'

export const ProfileForm = ({ user }: { user: User }) => {
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    contactNumber: user.contactNumber || '',
  })

  const { mutate: updateProfile, isPending } = useUpdateProfile({
    onSuccess: () => {
      // User data automatically refreshes
      // Success toast shown automatically
      router.push('/account')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({ data: formData })
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Updating...' : 'Update Profile'}
      </button>
    </form>
  )
}
```

### Example 3: Fetch with Query

```typescript
'use client'

import { useGetApiProductsByCategory } from '@/sdk'
import { useMemo } from 'react'

export const ProductList = ({ categoryId }: { categoryId: string }) => {
  const { data, isLoading, isError, error, refetch } = useGetApiProductsByCategory(
    { categoryId, page: 1 },
    {
      query: {
        enabled: !!categoryId,
        staleTime: 5 * 60 * 1000, // 5 minutes
      }
    }
  )

  const products = useMemo(() => data?.data?.docs || [], [data])
  const pagination = useMemo(() => ({
    totalPages: data?.data?.totalPages || 0,
    currentPage: data?.data?.page || 1,
    hasNextPage: data?.data?.hasNextPage || false,
  }), [data])

  if (isLoading) return <div>Loading products...</div>
  if (isError) return <div>Error: {error?.message}</div>

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <button onClick={() => refetch()}>Refresh</button>
    </div>
  )
}
```

---

## Troubleshooting

### Issue: Mutation doesn't invalidate cache

**Solution:** Check that you're invalidating queries in the `onSuccess` callback:

```typescript
onSuccess: async () => {
  await queryClient.invalidateQueries({
    queryKey: queryKeys.yourResource.all,
  })
}
```

### Issue: Type errors with mutation data

**Solution:** Check the expected data format in `src/lib/mutations.ts`:

```typescript
// Check the interface
export interface CreateReviewData {
  productId: string
  customerName: string
  // ...
}

// Use it correctly
createReview({
  productId: '123',
  customerName: 'John',
  // ...
})
```

### Issue: Generated hook not found

**Solution:** 
1. Check if endpoint exists in OpenAPI spec (`public/openapi.json`)
2. Regenerate SDK: `pnpm run generate:sdk`
3. Check `src/sdk/index.ts` for available hooks

### Issue: Custom endpoint not working

**Solution:** Make sure you're using `httpRequest` correctly:

```typescript
return httpRequest<ResponseType>({
  method: 'POST',
  path: '/api/your-endpoint',
  body: data,
})
```

---

## Quick Reference

### Import Mutations
```typescript
import {
  useCreateReview,
  useUpdateProfile,
  useChangePassword,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
} from '@/lib/mutations'
```

### Import Queries
```typescript
import {
  useGetApiUsers,
  useGetApiProductsByCategory,
  useGetApiCategoriesBySlug,
} from '@/lib/sdk'
```

### Import Query Keys
```typescript
import { queryKeys } from '@/lib/query-keys'

// Use for cache invalidation
queryKeys.products.byCategory(categoryId)
queryKeys.users.me()
queryKeys.reviews.all
```

### Mutation Hook Pattern
```typescript
const { mutate, isPending, isError, error, data } = useMutationHook({
  onSuccess: () => {
    // Handle success
  },
  onError: (error) => {
    // Handle error (toast already shown)
  },
})

mutate(mutationData)
```

### Query Hook Pattern
```typescript
const { data, isLoading, isError, error, refetch } = useQueryHook(
  params,
  {
    query: {
      enabled: !!someCondition,
      staleTime: 5 * 60 * 1000,
    }
  }
)
```

---

## Summary

1. **Use centralized mutations** from `src/lib/mutations.ts`
2. **Use generated queries** from `@/sdk`
3. **Add new mutations** to `src/lib/mutations.ts` (never in components)
4. **Invalidate cache** after mutations
5. **Handle loading/error states** with `isPending`, `isLoading`, `isError`
6. **Type everything** with TypeScript

**Questions?** Check `src/lib/mutations.ts` for existing examples or contact the backend team for API endpoint details.

---

*Last updated: 2024*

