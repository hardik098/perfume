'use client'

import { useAuth } from '@/providers/Auth'
import { useCallback } from 'react'
import { toast } from 'sonner'

export interface ProtectedActionOptions {
  requireAuth: boolean
  action: () => void | Promise<void>
  loginPromptMessage?: string
  onSuccessMessage?: string
  onErrorMessage?: string
}

/**
 * Hook for executing actions that require authentication
 * 
 * If user is not authenticated and action requires auth,
 * opens the auth modal with a callback to execute the action after login
 * 
 * @example
 * ```tsx
 * const { executeProtectedAction } = useProtectedAction()
 * 
 * const handleAddToWishlist = () => {
 *   executeProtectedAction({
 *     requireAuth: true,
 *     action: async () => {
 *       await addToWishlist(productId)
 *     },
 *     loginPromptMessage: 'Please login to add items to your wishlist',
 *     onSuccessMessage: 'Added to wishlist',
 *   })
 * }
 * ```
 */
export function useProtectedAction() {
  const { user, openAuthModal } = useAuth()

  const executeProtectedAction = useCallback(
    async (options: ProtectedActionOptions) => {
      const {
        requireAuth,
        action,
        loginPromptMessage = 'Please login to continue',
        onSuccessMessage,
        onErrorMessage = 'Action failed. Please try again.',
      } = options

      // If auth required but user not logged in, open auth modal
      if (requireAuth && !user) {
        openAuthModal({
          mode: 'login',
          message: loginPromptMessage,
          onSuccess: async () => {
            try {
              await action()
              if (onSuccessMessage) {
                toast.success(onSuccessMessage)
              }
            } catch (_error) {
              // Error handled by toast notification
              toast.error(onErrorMessage)
            }
          },
        })
        return false
      }

      // User is authenticated, execute action immediately
      try {
        await action()
        if (onSuccessMessage) {
          toast.success(onSuccessMessage)
        }
        return true
      } catch (_error) {
        // Error handled by toast notification
        toast.error(onErrorMessage)
        return false
      }
    },
    [user, openAuthModal]
  )

  return {
    executeProtectedAction,
    isAuthenticated: !!user,
    user,
  }
}

