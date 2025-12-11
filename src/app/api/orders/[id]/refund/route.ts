import { refundRazorpayPayment, convertToPaise } from '@/lib/razorpay'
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
    
    // Only admins can process refunds
    const isAdmin = headersList.get('x-payload-user')?.includes('admins')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { amount, reason } = body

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

    // Check if order has payment
    const orderWithPayment = order as { razorpayPaymentId?: string }
    if (!orderWithPayment.razorpayPaymentId) {
      return NextResponse.json(
        { error: 'Order does not have a payment ID' },
        { status: 400 },
      )
    }

    // Get payment ID from order
    const paymentId = orderWithPayment.razorpayPaymentId

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Payment ID not found for this order' },
        { status: 400 },
      )
    }

    // Calculate refund amount (full or partial)
    const refundAmount = amount 
      ? convertToPaise(amount)
      : order.amount 
        ? convertToPaise(order.amount)
        : undefined

    // Process refund via Razorpay
    const refund = await refundRazorpayPayment(paymentId, refundAmount, {
      reason: reason || 'Order cancellation',
      orderId: order.id,
    })

    // Update order status
    await payload.update({
      collection: 'orders',
      id,
      data: {
        status: 'refunded',
      },
      overrideAccess: true,
    })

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
        amount: amount || order.amount || 0,
        items: order.items as never,
      },
      overrideAccess: true,
    })

    // Send WhatsApp notification for refund
    try {
      const { notifyOrderRefunded } = await import('@/lib/whatsapp/helpers')
      const updatedOrder = await payload.findByID({
        collection: 'orders',
        id,
        overrideAccess: true,
      })
      if (updatedOrder) {
        await notifyOrderRefunded(updatedOrder, payload, (refund as { id?: string })?.id)
      }
    } catch (notificationError) {
      // Don't fail the refund if notification fails
      console.error('Failed to send refund WhatsApp notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      message: 'Refund processed successfully',
      refundId: (refund as { id?: string })?.id,
    })
  } catch (error) {
    console.error('Error processing refund:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to process refund',
      },
      { status: 500 },
    )
  }
}

