'use client'

import { useRouter } from 'next/navigation'
import React from 'react'

// LoginForm is deprecated - use LoginWithOTP component instead
// This component is kept for backward compatibility but redirects to OTP flow
export const LoginForm: React.FC = () => {
  const router = useRouter()
  
  React.useEffect(() => {
    // Redirect to home or show auth modal
    router.push('/')
  }, [router])

  return (
    <div className="text-center p-8">
      <p className="text-muted-foreground">Please use the OTP login option from the header.</p>
    </div>
  )
}
