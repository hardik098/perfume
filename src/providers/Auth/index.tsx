'use client'

import type { User } from '@/payload-types'

import { httpRequest } from '@/lib/http-client'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

// OTP-based auth - no password functions needed
type Create = (args: {
  contactNumber: string
  firstName?: string
  lastName?: string
}) => Promise<void>

type Login = (args: { contactNumber: string; otp: string }) => Promise<User>

type Logout = () => Promise<void>

export interface AuthModalState {
  isOpen: boolean
  mode?: 'login' | 'signup' // Deprecated - kept for backward compatibility
  message?: string
  onSuccess?: () => void
}

export interface OpenAuthModalOptions {
  mode?: 'login' | 'signup' // Deprecated - kept for backward compatibility
  message?: string
  onSuccess?: () => void
}

type AuthContext = {
  create: Create
  login: Login
  logout: Logout
  setUser: (user: User | null) => void
  status: 'loggedIn' | 'loggedOut' | undefined
  user?: User | null
  authModal: AuthModalState
  openAuthModal: (options: OpenAuthModalOptions) => void
  closeAuthModal: () => void
  // OTP functions
  sendOTP: (contactNumber: string) => Promise<{ success: boolean; error?: string }>
  verifyOTP: (contactNumber: string, otp: string) => Promise<{ success: boolean; user?: User; error?: string }>
  resendOTP: (contactNumber: string) => Promise<{ success: boolean; error?: string }>
}

const Context = createContext({} as AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()
  const [status, setStatus] = useState<'loggedIn' | 'loggedOut' | undefined>()

  const [authModal, setAuthModal] = useState<AuthModalState>({
    isOpen: false,
    mode: 'login',
    message: undefined,
    onSuccess: undefined,
  })

  const openAuthModal = useCallback((options: OpenAuthModalOptions) => {
    setAuthModal({
      isOpen: true,
      mode: options.mode || 'login',
      message: options.message,
      onSuccess: options.onSuccess,
    })
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModal({
      isOpen: false,
      mode: 'login',
      message: undefined,
      onSuccess: undefined,
    })
  }, [])

  // OTP-based create (auto-creates user on OTP verification)
  const create = useCallback<Create>(async (_args) => {
    // This is handled by verifyOTP - users are auto-created
    // This function is kept for backward compatibility but does nothing
    return Promise.resolve()
  }, [])

  // OTP-based login (uses verifyOTP)
  const login = useCallback<Login>(async (args) => {
    try {
      const response = await httpRequest<{
        errors?: Array<{ message: string }>
        user?: User
      }>({
        method: 'POST',
        path: '/api/users/verify-otp',
        body: {
          contactNumber: args.contactNumber,
          otp: args.otp,
        },
        credentials: 'include',
      })

      if (response.errors) {
        throw new Error(response.errors[0].message)
      }
      if (response.user) {
        setUser(response.user)
        setStatus('loggedIn')
        return response.user
      }

      throw new Error('Invalid OTP')
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('An error occurred while attempting to login.')
    }
  }, [])

  const logout = useCallback<Logout>(async () => {
    try {
      await httpRequest({
        method: 'POST',
        path: '/api/users/logout',
        credentials: 'include',
      })
      setUser(null)
      setStatus('loggedOut')
    } catch (_e) {
      throw new Error('An error occurred while attempting to logout.')
    }
  }, [])

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const response = await httpRequest<{ user?: User }>({
          method: 'GET',
          path: '/api/users/me',
          credentials: 'include',
        })

        setUser(response.user || null)
        setStatus(response.user ? 'loggedIn' : undefined)
      } catch (_e) {
        setUser(null)
      }
    }

    void fetchMe()
  }, [])

  // OTP functions
  const sendOTP = useCallback(async (contactNumber: string) => {
    try {
      const response = await httpRequest<{
        success?: boolean
        error?: string
        message?: string
      }>({
        method: 'POST',
        path: '/api/users/send-otp',
        body: { contactNumber },
        credentials: 'include',
      })

      if (response.error) {
        return { success: false, error: response.error }
      }

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send OTP',
      }
    }
  }, [])

  const verifyOTP = useCallback(async (contactNumber: string, otp: string) => {
    try {
      const response = await httpRequest<{
        success?: boolean
        user?: User
        error?: string
        message?: string
        needsProfileCompletion?: boolean
      }>({
        method: 'POST',
        path: '/api/users/verify-otp',
        body: { contactNumber, otp },
        credentials: 'include',
      })

      if (response.error) {
        return { success: false, error: response.error }
      }

      if (response.user) {
        setUser(response.user)
        setStatus('loggedIn')
        return { success: true, user: response.user, needsProfileCompletion: response.needsProfileCompletion }
      }

      return { success: false, error: 'Invalid OTP' }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify OTP',
      }
    }
  }, [])

  const resendOTP = useCallback(async (contactNumber: string) => {
    try {
      const response = await httpRequest<{
        success?: boolean
        error?: string
        message?: string
      }>({
        method: 'POST',
        path: '/api/users/resend-otp',
        body: { contactNumber },
        credentials: 'include',
      })

      if (response.error) {
        return { success: false, error: response.error }
      }

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to resend OTP',
      }
    }
  }, [])

  return (
    <Context.Provider
      value={{
        create,
        login,
        logout,
        setUser,
        status,
        user,
        authModal,
        openAuthModal,
        closeAuthModal,
        sendOTP,
        verifyOTP,
        resendOTP,
      }}
    >
      {children}
    </Context.Provider>
  )
}

type UseAuth = () => AuthContext

export const useAuth: UseAuth = () => useContext(Context)

