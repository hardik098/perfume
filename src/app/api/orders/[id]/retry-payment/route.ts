import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { createRazorpayOrder, convertToPaise } from '@/lib/razorpay'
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
    const isOwner = customerUser && order.customer && (
      (typeof order.customer === 'object' ? order.customer.id : order.customer) === customerUser.id
    )

    if (!isOwner) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if order can retry payment
    if (order.status !== 'processing') {
      return NextResponse.json(
        { error: 'Order is not in processing status. Cannot retry payment.' },
        { status: 400 },
      )
    }

    // Check if order has items
    if (!order.items || order.items.length === 0) {
      return NextResponse.json(
        { error: 'Order has no items' },
        { status: 400 },
      )
    }

    // Create new Razorpay order
    const amountInPaise = order.amount ? convertToPaise(order.amount) : 0
    const razorpayOrder = await createRazorpayOrder({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `order_${order.id}_retry_${Date.now()}`,
      notes: {
        orderId: order.id,
        customerContact: order.customerEmail || 'guest',
        retry: 'true',
      },
    })

    // Update order with new Razorpay order ID
    await payload.update({
      collection: 'orders',
      id,
      data: {
        // @ts-expect-error - razorpayOrderId field will be added by Payload config
        razorpayOrderId: razorpayOrder.id,
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error('Error creating retry payment:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to create retry payment',
      },
      { status: 500 },
    )
  }
}

