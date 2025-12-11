'use client'

import { useAuth } from '@/providers/Auth'
import { AuthModal } from './AuthModal'

/**
 * Global auth modal provider
 * 
 * Renders the auth modal and connects it to the auth context
 * Should be placed in the root layout
 */
export function AuthModalProvider() {
  const { authModal, closeAuthModal } = useAuth()

  return (
    <AuthModal
      isOpen={authModal.isOpen}
      onClose={closeAuthModal}
      defaultTab={authModal.mode}
      message={authModal.message}
      onSuccess={authModal.onSuccess}
    />
  )
}

