import { verifyRazorpayWebhookSignature, convertToRupees } from '@/lib/razorpay'
import { NextResponse } from 'next/server'

/**
 * Razorpay Webhook Handler
 * 
 * This endpoint handles webhook events from Razorpay.
 * Make sure to configure the webhook URL in your Razorpay Dashboard:
 * https://dashboard.razorpay.com/app/webhooks
 * 
 * Set the webhook URL to: https://yourdomain.com/api/razorpay/webhook
 * 
 * Events to enable:
 * - payment.captured
 * - payment.failed
 * - order.paid
 */
export async function POST(request: Request) {
  try {
    // Get webhook signature from headers
    const webhookSignature = request.headers.get('x-razorpay-signature')

    if (!webhookSignature) {
      return NextResponse.json(
        { success: false, error: 'Missing webhook signature' },
        { status: 400 },
      )
    }

    // Get raw body as text
    const webhookBody = await request.text()

    // Verify webhook signature
    const isValid = verifyRazorpayWebhookSignature(webhookBody, webhookSignature)

    if (!isValid) {
      console.error('Invalid Razorpay webhook signature')
      return NextResponse.json(
        { success: false, error: 'Invalid webhook signature' },
        { status: 400 },
      )
    }

    // Parse the webhook body
    const webhookData = JSON.parse(webhookBody)
    const event = webhookData.event
    const paymentEntity = webhookData.payload?.payment?.entity || webhookData.payload?.order?.entity

    console.log('Razorpay webhook received:', event)

    // Handle different webhook events
    switch (event) {
      case 'payment.captured': {
        // Payment was successfully captured
        const paymentId = paymentEntity.id
        const orderId = paymentEntity.order_id
        const amount = convertToRupees(paymentEntity.amount)
        const currency = paymentEntity.currency
        const method = paymentEntity.method

        // For webhook events, we'll just log them since we handle verification in the frontend
        console.log(`Payment captured: ${paymentId} for order: ${orderId}`)
        console.log(`Amount: ${amount} ${currency}, Method: ${method}`)
        
        // You can implement additional logic here if needed

        break
      }

      case 'payment.failed': {
        // Payment failed
        const paymentId = paymentEntity.id
        const orderId = paymentEntity.order_id
        const errorCode = paymentEntity.error_code
        const errorDescription = paymentEntity.error_description

        console.log(`Payment failed: ${paymentId} for order: ${orderId}`)
        console.log(`Error: ${errorCode} - ${errorDescription}`)

        break
      }

      case 'order.paid': {
        // Order was fully paid
        const orderId = paymentEntity.id
        const amount = convertToRupees(paymentEntity.amount_paid)

        console.log(`Order paid: ${orderId} with amount ${amount}`)

        break
      }

      default:
        console.log(`Unhandled webhook event: ${event}`)
    }

    return NextResponse.json({ success: true, received: true })
  } catch (error) {
    console.error('Error processing Razorpay webhook:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Webhook processing failed',
      },
      { status: 500 },
    )
  }
}

