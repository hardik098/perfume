import { useCallback, useEffect, useState } from 'react'

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description?: string
  order_id: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
  theme?: {
    color?: string
  }
  handler: (response: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) => void
  modal?: {
    ondismiss?: () => void
  }
}

interface RazorpayInstance {
  open: () => void
  close: () => void
  on: (event: string, handler: () => void) => void
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

export function useRazorpay() {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Check if Razorpay script is already loaded
    if (window.Razorpay) {
      setIsLoaded(true)
      return
    }

    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => {
      setIsLoaded(true)
    }
    script.onerror = () => {
      console.error('Failed to load Razorpay SDK')
    }

    document.body.appendChild(script)

    return () => {
      // Cleanup: remove script if component unmounts before loading
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  const openRazorpay = useCallback(
    (options: RazorpayOptions): RazorpayInstance | null => {
      if (!isLoaded || !window.Razorpay) {
        console.error('Razorpay SDK not loaded')
        return null
      }

      const razorpayInstance = new window.Razorpay(options)
      razorpayInstance.open()

      return razorpayInstance
    },
    [isLoaded],
  )

  return {
    isLoaded,
    openRazorpay,
  }
}

