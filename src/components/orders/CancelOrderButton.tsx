'use client'

import { Button } from '@/components/ui/button'
import { httpRequest } from '@/lib/http-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface CancelOrderButtonProps {
  orderId: string
  orderStatus?: string | null
}

export function CancelOrderButton({ orderId, orderStatus }: CancelOrderButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)

  // Don't show cancel button if order is already cancelled, refunded, or delivered
  const canCancel = orderStatus && 
    orderStatus !== 'cancelled' && 
    orderStatus !== 'refunded' && 
    orderStatus !== 'delivered' &&
    orderStatus !== 'shipped'

  if (!canCancel) {
    return null
  }

  const handleCancel = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for cancellation')
      return
    }

    setIsCancelling(true)

    try {
      const response = await httpRequest<{ success: boolean; message?: string }>({
        method: 'POST',
        path: `/api/orders/${orderId}/cancel`,
        credentials: 'include',
        body: { reason: reason.trim() },
      })

      if (response.success) {
        toast.success('Order cancelled successfully')
        setOpen(false)
        setReason('')
        // Refresh the page to show updated status
        router.refresh()
      } else {
        throw new Error(response.message || 'Failed to cancel order')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel order'
      toast.error(errorMessage)
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-50">
          Cancel Order
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Order</DialogTitle>
          <DialogDescription>
            Are you sure you want to cancel this order? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="reason">Reason for Cancellation</Label>
            <Textarea
              id="reason"
              placeholder="Please tell us why you're cancelling this order..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-2"
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isCancelling}>
            Keep Order
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleCancel} 
            disabled={isCancelling || !reason.trim()}
          >
            {isCancelling ? 'Cancelling...' : 'Cancel Order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

