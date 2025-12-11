import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

/**
 * Batched endpoint to get all account counts in a single request
 * Returns addresses, orders, and wishlist counts
 */
export async function GET() {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)

    if (!customerUser) {
      return NextResponse.json(
        {
          addresses: 0,
          orders: 0,
          wishlist: 0,
        },
        { status: 200 }
      )
    }

    // Execute all count queries in parallel for better performance
    const [addressesResult, ordersResult, wishlistResult] = await Promise.all([
      payload.count({
        collection: 'addresses',
        where: {
          customer: {
            equals: customerUser.id,
          },
        },
      }),
      payload.count({
        collection: 'orders',
        where: {
          customer: {
            equals: customerUser.id,
          },
        },
      }),
      payload.count({
        collection: 'wishlists',
        where: {
          user: {
            equals: customerUser.id,
          },
        },
      }),
    ])

    return NextResponse.json({
      addresses: addressesResult.totalDocs || 0,
      orders: ordersResult.totalDocs || 0,
      wishlist: wishlistResult.totalDocs || 0,
    })
  } catch (_error) {
    return NextResponse.json(
      {
        addresses: 0,
        orders: 0,
        wishlist: 0,
      },
      { status: 200 }
    )
  }
}

