import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { createRazorpayOrder, convertToPaise } from '@/lib/razorpay'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

interface CreateOrderRequest {
  amount: number // Amount in rupees
  currency?: string
  cartItems: Array<{
    product: string | object
    variant?: string | object
    quantity: number
  }>
  billingAddress: object
  shippingAddress?: object
  email?: string
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)

    const body = (await request.json()) as CreateOrderRequest

    const { amount, currency = 'INR', cartItems, billingAddress, shippingAddress, email } = body

    // Validate request
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid amount' },
        { status: 400 },
      )
    }

    if (!cartItems || !cartItems.length) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 },
      )
    }

    if (!billingAddress) {
      return NextResponse.json(
        { success: false, error: 'Billing address is required' },
        { status: 400 },
      )
    }

    // Validate stock availability before creating order
    const stockErrors: string[] = []
    for (const item of cartItems) {
      const productId = typeof item.product === 'object' && item.product !== null && 'id' in item.product
        ? (item.product as { id: string }).id
        : typeof item.product === 'string' ? item.product : null
      const variantId = typeof item.variant === 'object' && item.variant !== null && 'id' in item.variant
        ? (item.variant as { id: string }).id
        : typeof item.variant === 'string' ? item.variant : undefined
      const quantity = item.quantity || 1

      if (!productId) continue

      try {
        const product = await payload.findByID({
          collection: 'products',
          id: productId,
          overrideAccess: true,
          depth: 2,
        })

        if (variantId && product.enableVariants) {
          // Check variant inventory
          const variants = product.variants?.docs || []
          const variant = variants.find((v) => {
            const vId = typeof v === 'object' ? v.id : v
            return vId === variantId
          })

          if (variant && typeof variant === 'object') {
            const availableStock = variant.inventory || 0
            if (availableStock < quantity) {
              const variantName = variant.title || variant.id
              stockErrors.push(`${variantName}: Only ${availableStock} available, requested ${quantity}`)
            }
          } else {
            stockErrors.push(`Variant not found for product ${product.title || productId}`)
          }
        } else {
          // Check product inventory
          const availableStock = product.inventory || 0
          if (availableStock < quantity) {
            stockErrors.push(`${product.title || productId}: Only ${availableStock} available, requested ${quantity}`)
          }
        }
      } catch (error) {
        console.error(`Error checking stock for product ${productId}:`, error)
        stockErrors.push(`Unable to verify stock for product ${productId}`)
      }
    }

    if (stockErrors.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Insufficient stock',
          details: stockErrors,
        },
        { status: 400 },
      )
    }

    // Convert amount to paise (smallest currency unit)
    const amountInPaise = convertToPaise(amount)

    // Validate and format email - don't use phone number as email
    const isValidEmail = email && email.includes('@')
    const customerEmail = isValidEmail ? email : undefined

    // Create a temporary order record to track this payment
    // Status starts as 'pending' until payment is initiated
    const orderRecord = await payload.create({
      collection: 'orders',
      data: {
        currency: 'USD',
        customer: customerUser?.id || undefined,
        customerEmail: customerEmail,
        shippingAddress: shippingAddress || billingAddress,
        items: cartItems as never,
        status: 'processing' as const, // Will be updated to 'completed' after payment
        amount: amount,
      },
      overrideAccess: true,
    })

    // Create Razorpay order
    const razorpayOrder = await createRazorpayOrder({
      amount: amountInPaise,
      currency: currency,
      receipt: `order_${orderRecord.id}`,
      notes: {
        orderId: orderRecord.id,
        customerContact: email || customerUser?.contactNumber || 'guest',
      },
    })

    // Update order with Razorpay order ID and change status to 'processing' (payment initiated)
    await payload.update({
      collection: 'orders',
      id: orderRecord.id,
      data: {
        // Store Razorpay order ID in a custom field or notes
        // @ts-expect-error: razorpayOrderId might not exist in type definition
        razorpayOrderId: razorpayOrder.id,
        status: 'processing', // Payment modal opened, order is now processing
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      orderId: orderRecord.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order',
      },
      { status: 500 },
    )
  }
}

