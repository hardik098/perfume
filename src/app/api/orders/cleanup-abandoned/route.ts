import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

/**
 * Cleanup abandoned orders (orders in 'processing' status older than 24 hours)
 * This should be called by a cron job or scheduled task
 */
export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    
    // Only admins or system can call this
    const isAdmin = headersList.get('x-payload-user')?.includes('admins')
    const isSystem = headersList.get('x-system-key') === process.env.SYSTEM_KEY
    
    if (!isAdmin && !isSystem) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await request.json().catch(() => ({}))
    const hoursOld = body.hoursOld || 24 // Default 24 hours

    // Calculate cutoff date
    const cutoffDate = new Date()
    cutoffDate.setHours(cutoffDate.getHours() - hoursOld)

    // Find abandoned orders
    const abandonedOrders = await payload.find({
      collection: 'orders',
      where: {
        and: [
          {
            status: {
              equals: 'processing',
            },
          },
          {
            createdAt: {
              less_than: cutoffDate.toISOString(),
            },
          },
        ],
      },
      limit: 100, // Process in batches
      overrideAccess: true,
    })

    let cancelledCount = 0

    // Cancel abandoned orders
    for (const order of abandonedOrders.docs) {
      try {
        await payload.update({
          collection: 'orders',
          id: order.id,
          data: {
            status: 'cancelled',
            // @ts-expect-error - cancellationReason field will be added by Payload config
            cancellationReason: `Abandoned order - no payment received within ${hoursOld} hours`,
          },
          overrideAccess: true,
        })
        cancelledCount++
      } catch (error) {
        console.error(`Error cancelling order ${order.id}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${cancelledCount} abandoned orders`,
      cancelledCount,
      totalFound: abandonedOrders.docs.length,
    })
  } catch (error) {
    console.error('Error cleaning up abandoned orders:', error)
    return NextResponse.json(
      { error: 'Failed to cleanup abandoned orders' },
      { status: 500 },
    )
  }
}

