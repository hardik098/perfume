'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { httpRequest } from '@/lib/http-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

interface OrderManagementProps {
  orderId: string
  currentStatus?: string | null
  trackingNumber?: string | null
  razorpayPaymentId?: string | null
  orderAmount?: number | null
}

export function OrderManagement({
  orderId,
  currentStatus,
  trackingNumber: currentTrackingNumber,
  razorpayPaymentId,
  orderAmount,
}: OrderManagementProps) {
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus || 'processing')
  const [trackingNumber, setTrackingNumber] = useState(currentTrackingNumber || '')
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const [isProcessingRefund, setIsProcessingRefund] = useState(false)

  const handleUpdateStatus = async () => {
    setIsUpdating(true)

    try {
      const response = await httpRequest<{ success: boolean; message?: string }>({
        method: 'PATCH',
        path: `/api/orders/${orderId}/status`,
        credentials: 'include',
        body: {
          status,
          trackingNumber: trackingNumber.trim() || undefined,
        },
      })

      if (response.success) {
        toast.success('Order status updated successfully')
        router.refresh()
      } else {
        throw new Error(response.message || 'Failed to update order status')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update order status'
      toast.error(errorMessage)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleProcessRefund = async () => {
    if (!razorpayPaymentId) {
      toast.error('Payment ID not found for this order')
      return
    }

    setIsProcessingRefund(true)

    try {
      const amount = refundAmount ? parseFloat(refundAmount) : undefined
      
      if (amount && amount <= 0) {
        toast.error('Refund amount must be greater than 0')
        return
      }

      const response = await httpRequest<{ success: boolean; message?: string; refundId?: string }>({
        method: 'POST',
        path: `/api/orders/${orderId}/refund`,
        credentials: 'include',
        body: {
          amount,
          reason: refundReason.trim() || 'Order refund',
        },
      })

      if (response.success) {
        toast.success(`Refund processed successfully${response.refundId ? ` (ID: ${response.refundId})` : ''}`)
        setRefundAmount('')
        setRefundReason('')
        router.refresh()
      } else {
        throw new Error(response.message || 'Failed to process refund')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process refund'
      toast.error(errorMessage)
    } finally {
      setIsProcessingRefund(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Update Order Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="status">Order Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="trackingNumber">Tracking Number</Label>
            <Input
              id="trackingNumber"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number"
            />
          </div>

          <Button onClick={handleUpdateStatus} disabled={isUpdating}>
            {isUpdating ? 'Updating...' : 'Update Status'}
          </Button>
        </CardContent>
      </Card>

      {razorpayPaymentId && (currentStatus === 'completed' || currentStatus === 'cancelled') && (
        <Card>
          <CardHeader>
            <CardTitle>Process Refund</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="refundAmount">
                Refund Amount {orderAmount ? `(Max: ₹${orderAmount})` : ''}
              </Label>
              <Input
                id="refundAmount"
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder={orderAmount ? `Enter amount (default: ₹${orderAmount})` : 'Enter amount'}
                min="0"
                max={orderAmount?.toString() || undefined}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Leave empty for full refund
              </p>
            </div>

            <div>
              <Label htmlFor="refundReason">Refund Reason</Label>
              <Input
                id="refundReason"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Enter reason for refund"
              />
            </div>

            <Button 
              onClick={handleProcessRefund} 
              disabled={isProcessingRefund}
              variant="destructive"
            >
              {isProcessingRefund ? 'Processing...' : 'Process Refund'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

