import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)
    const { id } = await params

    const body = await request.json()
    const { reason } = body

    // Get order
    const order = await payload.findByID({
      collection: 'orders',
      id,
      overrideAccess: true,
      depth: 2,
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check access
    const isAdmin = headersList.get('x-payload-user')?.includes('admins')
    const isOwner = customerUser && order.customer && (
      (typeof order.customer === 'object' ? order.customer.id : order.customer) === customerUser.id
    )

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if order can be cancelled
    const orderStatus = order.status as string | null
    if (orderStatus === 'cancelled') {
      return NextResponse.json({ error: 'Order is already cancelled' }, { status: 400 })
    }

    if (orderStatus === 'refunded') {
      return NextResponse.json({ error: 'Order is already refunded' }, { status: 400 })
    }

    if (orderStatus === 'delivered') {
      return NextResponse.json({ error: 'Delivered orders cannot be cancelled' }, { status: 400 })
    }

    // Check if order was paid and process automatic refund
    const orderWithPayment = order as { razorpayPaymentId?: string; amount?: number }
    let refundProcessed = false
    let refundId: string | undefined

    if (orderWithPayment.razorpayPaymentId && order.status === 'completed') {
      try {
        // Import refund function
        const { refundRazorpayPayment, convertToPaise } = await import('@/lib/razorpay')
        
        // Process automatic refund
        const refundAmount = orderWithPayment.amount 
          ? convertToPaise(orderWithPayment.amount)
          : undefined

        const refund = await refundRazorpayPayment(
          orderWithPayment.razorpayPaymentId,
          refundAmount,
          {
            reason: reason || 'Order cancellation',
            orderId: order.id,
          }
        )

        refundProcessed = true
        refundId = (refund as { id?: string })?.id

        // Create refund transaction record
        await payload.create({
          collection: 'transactions',
          data: {
            currency: order.currency || 'USD',
            customer: order.customer 
              ? (typeof order.customer === 'object' ? order.customer.id : order.customer)
              : undefined,
            customerEmail: order.customerEmail,
            status: 'refunded',
            amount: orderWithPayment.amount || 0,
            items: order.items as never,
          },
          overrideAccess: true,
        })
      } catch (refundError) {
        console.error('Error processing automatic refund on cancellation:', refundError)
        // Continue with cancellation even if refund fails
        // Admin can process refund manually later
      }
    }

    // Update order status
    await payload.update({
      collection: 'orders',
      id,
      data: {
        status: refundProcessed ? 'refunded' : 'cancelled',
        // @ts-expect-error - cancellationReason field will be added by Payload config
        cancellationReason: reason || 'Cancelled by customer',
      },
      overrideAccess: true,
    })

    // Send WhatsApp notification for order cancellation
    try {
      const { notifyOrderCancelled } = await import('@/lib/whatsapp/helpers')
      const updatedOrder = await payload.findByID({
        collection: 'orders',
        id,
        overrideAccess: true,
      })
      if (updatedOrder) {
        await notifyOrderCancelled(updatedOrder, payload, reason || undefined, refundProcessed)
      }
    } catch (notificationError) {
      // Don't fail the cancellation if notification fails
      console.error('Failed to send order cancellation WhatsApp notification:', notificationError)
    }

    return NextResponse.json({ 
      success: true, 
      message: refundProcessed 
        ? 'Order cancelled and refund processed successfully' 
        : 'Order cancelled successfully',
      refundProcessed,
      refundId,
    })
  } catch (error) {
    console.error('Error cancelling order:', error)
    return NextResponse.json(
      { error: 'Failed to cancel order' },
      { status: 500 },
    )
  }
}

