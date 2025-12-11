'use client'

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import React from 'react'
import { LoginFormModal } from './LoginFormModal'

export interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  defaultTab?: 'login' | 'signup'
  onSuccess?: () => void
  message?: string
}

/**
 * Unified authentication modal component
 * 
 * Provides OTP-based authentication flow (mobile number + OTP)
 * 
 * @example
 * ```tsx
 * const { isOpen, onClose } = useAuthModal()
 * 
 * <AuthModal
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   message="Login to add items to your wishlist"
 *   onSuccess={() => {
 *     // Execute action after login
 *   }}
 * />
 * ```
 */
export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  message,
}: AuthModalProps) {
  const handleSuccess = () => {
    onClose()
    onSuccess?.()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Welcome</DialogTitle>
          {message && (
            <DialogDescription className="text-left">
              {message}
            </DialogDescription>
          )}
        </DialogHeader>

        <LoginFormModal onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  )
}

