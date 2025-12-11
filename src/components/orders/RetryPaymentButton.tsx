'use client'

import { Button } from '@/components/ui/button'
import { httpRequest } from '@/lib/http-client'
import { useRazorpay } from '@/hooks/useRazorpay'
import { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface RetryPaymentButtonProps {
  orderId: string
  orderStatus?: string | null
  orderAmount?: number | null
}

export function RetryPaymentButton({ orderId, orderStatus }: RetryPaymentButtonProps) {
  const [isRetrying, setIsRetrying] = useState(false)
  const { openRazorpay, isLoaded: isRazorpayLoaded } = useRazorpay()
  const router = useRouter()

  // Show for pending or processing orders (payment not completed)
  if (orderStatus !== 'processing' && orderStatus !== 'pending') {
    return null
  }

  const handleRetryPayment = async () => {
    if (!isRazorpayLoaded) {
      toast.error('Payment system is loading. Please try again.')
      return
    }

    setIsRetrying(true)

    try {
      // Get retry payment details
      const retryData = await httpRequest<{
        success: boolean
        orderId: string
        razorpayOrderId: string
        amount: number
        currency: string
        keyId: string
      }>({
        method: 'POST',
        path: `/api/orders/${orderId}/retry-payment`,
        credentials: 'include',
      })

      if (!retryData.success) {
        throw new Error('Failed to create retry payment')
      }

      // Open Razorpay payment modal
      openRazorpay({
        key: retryData.keyId,
        amount: retryData.amount,
        currency: retryData.currency,
        name: 'JI Perfumes',
        description: 'Retry Payment for Order',
        order_id: retryData.razorpayOrderId,
        theme: {
          color: '#000000',
        },
        handler: async (response) => {
          // Payment successful - verify payment
          try {
            const verifyData = await httpRequest<{
              success: boolean
              orderId: string
              transactionId: string
            }>({
              method: 'POST',
              path: '/api/razorpay/verify-payment',
              credentials: 'include',
              body: {
                orderId: retryData.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            })

            if (verifyData.success) {
              toast.success('Payment successful! Your order has been confirmed.')
              router.refresh()
            } else {
              throw new Error('Payment verification failed')
            }
          } catch (verifyError) {
            const errorMessage = verifyError instanceof Error ? verifyError.message : 'Payment verification failed'
            toast.error(errorMessage)
          }
        },
        modal: {
          ondismiss: () => {
            setIsRetrying(false)
            toast.info('Payment cancelled')
          },
        },
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to retry payment'
      toast.error(errorMessage)
    } finally {
      setIsRetrying(false)
    }
  }

  return (
    <Button 
      onClick={handleRetryPayment} 
      disabled={isRetrying || !isRazorpayLoaded}
      variant="default"
    >
      {isRetrying ? 'Processing...' : 'Retry Payment'}
    </Button>
  )
}

