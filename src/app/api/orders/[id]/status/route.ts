import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const ALLOWED_STATUSES = ['pending', 'processing', 'completed', 'cancelled', 'refunded', 'shipped', 'delivered'] as const
type OrderStatus = typeof ALLOWED_STATUSES[number]

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const payload = await getPayload({ config: configPromise })
    const headersList = await headers()
    
    // Only admins can update order status
    const isAdmin = headersList.get('x-payload-user')?.includes('admins')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, trackingNumber } = body

    if (!status || !ALLOWED_STATUSES.includes(status as OrderStatus)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${ALLOWED_STATUSES.join(', ')}` },
        { status: 400 },
      )
    }

    // Get order
    const order = await payload.findByID({
      collection: 'orders',
      id,
      overrideAccess: true,
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Update order
    const updateData: { status: OrderStatus } & Record<string, unknown> = { 
      status: status as 'processing' | 'completed' | 'cancelled' | 'refunded',
    }
    if (trackingNumber) {
      // trackingNumber field will be added by Payload config
      updateData.trackingNumber = trackingNumber
    }

    await payload.update({
      collection: 'orders',
      id,
      data: updateData as never,
      overrideAccess: true,
    })

    // Send WhatsApp notification for status update
    try {
      const { notifyOrderStatusUpdate } = await import('@/lib/whatsapp/helpers')
      const updatedOrder = await payload.findByID({
        collection: 'orders',
        id,
        overrideAccess: true,
      })
      if (updatedOrder) {
        await notifyOrderStatusUpdate(
          updatedOrder,
          payload,
          status,
          trackingNumber || (order as { trackingNumber?: string }).trackingNumber,
        )
      }
    } catch (notificationError) {
      // Don't fail the status update if notification fails
      console.error('Failed to send order status update WhatsApp notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        id: order.id,
        status,
        trackingNumber: trackingNumber || (order as { trackingNumber?: string }).trackingNumber,
      },
    })
  } catch (error) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 },
    )
  }
}

