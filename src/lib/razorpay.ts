import Razorpay from 'razorpay'
import crypto from 'crypto'

// Initialize Razorpay instance
let razorpayInstance: Razorpay | null = null

/**
 * Get or create Razorpay instance
 */
export function getRazorpayInstance(): Razorpay {
  if (!razorpayInstance) {
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in environment variables.')
    }

    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })
  }

  return razorpayInstance
}

/**
 * Create a Razorpay order
 */
export async function createRazorpayOrder(params: {
  amount: number // Amount in smallest currency unit (paise for INR)
  currency?: string
  receipt?: string
  notes?: Record<string, string>
}): Promise<{
  id: string
  entity: string
  amount: number
  amount_paid: number
  amount_due: number
  currency: string
  receipt: string
  status: string
  attempts: number
  notes: Record<string, string>
  created_at: number
}> {
  const razorpay = getRazorpayInstance()

  const orderOptions = {
    amount: params.amount,
    currency: params.currency || 'INR',
    receipt: params.receipt || `receipt_${Date.now()}`,
    notes: params.notes || {},
  }

  try {
    const order = await razorpay.orders.create(orderOptions)
    return order as never
  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    throw new Error('Failed to create payment order')
  }
}

/**
 * Verify Razorpay payment signature
 */
export function verifyRazorpaySignature(params: {
  orderId: string
  paymentId: string
  signature: string
}): boolean {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keySecret) {
      throw new Error('Razorpay key secret not configured')
    }

    const { orderId, paymentId, signature } = params

    // Create signature using orderId and paymentId
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex')

    // Compare signatures
    return generatedSignature === signature
  } catch (error) {
    console.error('Error verifying Razorpay signature:', error)
    return false
  }
}

/**
 * Verify Razorpay webhook signature
 */
export function verifyRazorpayWebhookSignature(
  webhookBody: string,
  webhookSignature: string,
): boolean {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

    if (!webhookSecret) {
      throw new Error('Razorpay webhook secret not configured')
    }

    const generatedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(webhookBody)
      .digest('hex')

    return generatedSignature === webhookSignature
  } catch (error) {
    console.error('Error verifying Razorpay webhook signature:', error)
    return false
  }
}

/**
 * Fetch payment details from Razorpay
 */
export async function fetchRazorpayPayment(paymentId: string): Promise<{
  id: string
  entity: string
  amount: number
  currency: string
  status: string
  order_id: string
  method: string
  captured: boolean
  email: string
  contact: string
  created_at: number
}> {
  const razorpay = getRazorpayInstance()

  try {
    const payment = await razorpay.payments.fetch(paymentId)
    return payment as never
  } catch (error) {
    console.error('Error fetching Razorpay payment:', error)
    throw new Error('Failed to fetch payment details')
  }
}

/**
 * Capture a payment (for authorized payments)
 */
export async function captureRazorpayPayment(
  paymentId: string,
  amount: number,
  currency = 'INR',
): Promise<unknown> {
  const razorpay = getRazorpayInstance()

  try {
    const payment = await razorpay.payments.capture(paymentId, amount, currency)
    return payment
  } catch (error) {
    console.error('Error capturing Razorpay payment:', error)
    throw new Error('Failed to capture payment')
  }
}

/**
 * Refund a payment
 */
export async function refundRazorpayPayment(
  paymentId: string,
  amount?: number,
  notes?: Record<string, string>,
): Promise<unknown> {
  const razorpay = getRazorpayInstance()

  try {
    const refund = await razorpay.payments.refund(paymentId, {
      amount,
      notes,
    })
    return refund
  } catch (error) {
    console.error('Error refunding Razorpay payment:', error)
    throw new Error('Failed to refund payment')
  }
}

/**
 * Convert amount to paise (smallest currency unit for INR)
 */
export function convertToPaise(amount: number): number {
  return Math.round(amount * 100)
}

/**
 * Convert paise to rupees
 */
export function convertToRupees(paise: number): number {
  return paise / 100
}












