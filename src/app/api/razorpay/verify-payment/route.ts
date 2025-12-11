import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { verifyRazorpaySignature, fetchRazorpayPayment, convertToRupees } from '@/lib/razorpay'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

interface VerifyPaymentRequest {
  orderId: string // Our internal order ID
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)

    const body = (await request.json()) as VerifyPaymentRequest

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body

    // Validate request
    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { success: false, error: 'Missing required payment details' },
        { status: 400 },
      )
    }

    // Verify signature
    const isValidSignature = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    })

    if (!isValidSignature) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment signature' },
        { status: 400 },
      )
    }

    // Fetch payment details from Razorpay
    const paymentDetails = await fetchRazorpayPayment(razorpayPaymentId)

    // Verify payment status
    if (paymentDetails.status !== 'captured' && paymentDetails.status !== 'authorized') {
      return NextResponse.json(
        { success: false, error: 'Payment not successful' },
        { status: 400 },
      )
    }

    // Get order details
    const order = await payload.findByID({
      collection: 'orders',
      id: orderId,
      overrideAccess: true,
    })

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 },
      )
    }

    // Create transaction record
    const transaction = await payload.create({
      collection: 'transactions',
      data: {
        currency: 'USD',
        customer: customerUser?.id || order.customer || undefined,
        customerEmail: paymentDetails.email || order.customerEmail || undefined,
        status: 'succeeded',
        amount: convertToRupees(paymentDetails.amount),
        items: order.items as never,
      },
      overrideAccess: true,
    })

    // Update order with payment ID and status
    await payload.update({
      collection: 'orders',
      id: orderId,
      data: {
        status: 'completed',
        transactions: [transaction.id],
        // @ts-expect-error: razorpayPaymentId might not exist in type definition
        razorpayPaymentId: razorpayPaymentId,
      },
      overrideAccess: true,
    })

    // Send WhatsApp notification for payment success
    try {
      const { notifyPaymentSuccess } = await import('@/lib/whatsapp/helpers')
      const updatedOrder = await payload.findByID({
        collection: 'orders',
        id: orderId,
        overrideAccess: true,
      })
      if (updatedOrder) {
        await notifyPaymentSuccess(updatedOrder, payload, razorpayPaymentId)
      }
    } catch (notificationError) {
      // Don't fail the payment verification if notification fails
      console.error('Failed to send payment success WhatsApp notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      orderId: orderId,
      transactionId: transaction.id,
      paymentStatus: paymentDetails.status,
    })
  } catch (error) {
    console.error('Error verifying Razorpay payment:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify payment',
      },
      { status: 500 },
    )
  }
}

