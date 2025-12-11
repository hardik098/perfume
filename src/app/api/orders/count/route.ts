import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function GET() {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    const customerUser = await getCustomerFromRequest(headersList)
    
    if (!customerUser) {
      return NextResponse.json({ count: 0 })
    }

    const result = await payload.find({
      collection: 'orders',
      where: {
        customer: {
          equals: customerUser.id,
        },
      },
      limit: 0,
    })

    return NextResponse.json({ count: result.totalDocs })
  } catch (_error) {
    return NextResponse.json({ count: 0 })
  }
}
