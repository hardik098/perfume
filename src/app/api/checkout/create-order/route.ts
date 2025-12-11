import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)

    const body = await request.json()

    const { cartItems, billingAddress, shippingAddress, email, subtotal } = body

    if (!cartItems || !cartItems.length) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    if (!billingAddress) {
      return NextResponse.json({ error: 'Billing address is required' }, { status: 400 })
    }

    // Create dummy transaction with admin context
    const transaction = await payload.create({
      collection: 'transactions',
      data: {
        currency: 'USD',
        customer: customerUser?.id || undefined,
        customerEmail: email || customerUser?.contactNumber || undefined,
        status: 'succeeded',
        amount: subtotal || 0,
        billingAddress: billingAddress,
        items: cartItems,
      },
      overrideAccess: true, // Allow creating transaction server-side
    })

    // Create order with transaction reference
    const order = await payload.create({
      collection: 'orders',
      data: {
        currency: 'USD',
        customer: customerUser?.id || undefined,
        customerEmail: email || customerUser?.contactNumber || undefined,
        shippingAddress: shippingAddress || billingAddress,
        items: cartItems,
        status: 'completed',
        amount: subtotal || 0,
        transactions: [transaction.id],
      },
    })

    return NextResponse.json({ orderId: order.id, transactionId: transaction.id })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order. Please try again.' },
      { status: 500 },
    )
  }
}

