import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { ProductItem } from '@/components/ProductItem'
import { AddressItem } from '@/components/addresses/AddressItem'
import { CancelOrderButton } from '@/components/orders/CancelOrderButton'
import { RetryPaymentButton } from '@/components/orders/RetryPaymentButton'
import { OrderManagement } from '@/components/admin/OrderManagement'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utilities/formatDateTime'
import { getAuthenticatedUser } from '@/utilities/getAuthenticatedUser'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { ChevronLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ email?: string }>
}

export default async function Order({ params, searchParams }: PageProps) {
  const { user, payload } = await getAuthenticatedUser()
  const isAdmin = user && 'collection' in user && user.collection === 'admins'

  const { id } = await params
  const { email = '' } = await searchParams

  let order: Order | null = null

  try {
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      user,
      overrideAccess: true,
      depth: 2,
      where: {
        and: [
          {
            id: {
              equals: id,
            },
          },
          ...(user
            ? [
                {
                  customer: {
                    equals: user.id,
                  },
                },
              ]
            : []),
          ...(email
            ? [
                {
                  customerEmail: {
                    equals: email,
                  },
                },
              ]
            : []),
        ],
      },
      select: {
        amount: true,
        currency: true,
        items: true,
        customerEmail: true,
        customer: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        shippingAddress: true,
        trackingNumber: true,
        cancellationReason: true,
        statusHistory: true,
      },
    })

    const canAccessAsGuest =
      !user &&
      email &&
      orderResult &&
      orderResult.customerEmail &&
      orderResult.customerEmail === email
    const canAccessAsUser =
      user &&
      orderResult &&
      orderResult.customer &&
      (typeof orderResult.customer === 'object'
        ? orderResult.customer.id
        : orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (_error) {
    // Error loading order - handled by error UI
  }

  if (!order) {
    notFound()
  }

  return (
    <div className="">
      <div className="flex gap-8 justify-between items-center mb-6">
        {user ? (
          <div className="flex gap-4">
            <Button asChild variant="ghost">
              <Link href="/orders">
                <ChevronLeftIcon />
                All orders
              </Link>
            </Button>
          </div>
        ) : (
          <div></div>
        )}

        <h1 className="text-sm uppercase font-mono px-2 bg-primary/10 rounded tracking-[0.07em]">
          <span className="">{`Order #${order.id}`}</span>
        </h1>
      </div>

      <div className="bg-card border rounded-lg px-6 py-4 flex flex-col gap-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="">
            <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Order Date</p>
            <p className="text-lg">
              <time dateTime={order.createdAt}>
                {formatDateTime({ date: order.createdAt, format: 'MMMM dd, yyyy' })}
              </time>
            </p>
          </div>

          <div className="">
            <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Total</p>
            {order.amount && <Price className="text-lg" amount={order.amount} />}
          </div>

          {order.status && (
            <div className="grow max-w-1/3">
              <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Status</p>
              <OrderStatus className="text-sm" status={order.status} />
            </div>
          )}
        </div>

        {order.items && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Items</h2>
            <ul className="flex flex-col gap-6">
              {order.items?.map((item, index) => {
                if (typeof item.product === 'string') {
                  return null
                }

                if (!item.product || typeof item.product !== 'object') {
                  return <div key={index}>This item is no longer available.</div>
                }

                const variant =
                  item.variant && typeof item.variant === 'object' ? item.variant : undefined

                return (
                  <li key={item.id}>
                    <ProductItem
                      product={item.product}
                      quantity={item.quantity}
                      variant={variant}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {order.shippingAddress && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Shipping Address</h2>

            {/* @ts-expect-error - some kind of type hell */}
            <AddressItem address={order.shippingAddress} hideActions />
          </div>
        )}

        {(order as { trackingNumber?: string }).trackingNumber && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Tracking</h2>
            <p className="text-lg font-mono">{(order as { trackingNumber?: string }).trackingNumber}</p>
          </div>
        )}

        {(order as { cancellationReason?: string }).cancellationReason && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Cancellation Reason</h2>
            <p className="text-lg">{(order as { cancellationReason?: string }).cancellationReason}</p>
          </div>
        )}

        {(() => {
          const statusHistory = (order as { statusHistory?: Array<{ status: string; changedAt: string; changedBy?: string; notes?: string }> }).statusHistory
          if (!statusHistory || statusHistory.length <= 1) {
            return null
          }
          return (
            <div>
              <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Status History</h2>
              <div className="space-y-3">
                {statusHistory
                  .slice()
                  .reverse()
                  .map((entry, index) => (
                    <div key={index} className="flex items-start gap-4 pb-3 border-b last:border-none">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <OrderStatus className="text-sm" status={entry.status as 'processing' | 'completed' | 'cancelled' | 'refunded' | null} />
                          <span className="text-sm text-muted-foreground">
                            {formatDateTime({ date: entry.changedAt, format: 'MMM dd, yyyy HH:mm' })}
                          </span>
                        </div>
                        {entry.changedBy && (
                          <p className="text-xs text-muted-foreground">
                            Changed by: {entry.changedBy === 'admin' ? 'Admin' : entry.changedBy === 'customer' ? 'Customer' : 'System'}
                          </p>
                        )}
                        {entry.notes && (
                          <p className="text-sm mt-1 text-muted-foreground">{entry.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )
        })()}

        {/* Action Buttons - Customer View */}
        {!isAdmin && (
          <div className="flex gap-4 items-center">
            <CancelOrderButton 
              orderId={order.id} 
              orderStatus={order.status}
            />
            <RetryPaymentButton 
              orderId={order.id}
              orderStatus={order.status}
              orderAmount={order.amount}
            />
          </div>
        )}

        {/* Admin Order Management */}
        {isAdmin && (
          <div className="border-t pt-6 mt-6">
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Admin Management</h2>
            <OrderManagement
              orderId={order.id}
              currentStatus={order.status || undefined}
              trackingNumber={(order as { trackingNumber?: string })?.trackingNumber}
              razorpayPaymentId={(order as { razorpayPaymentId?: string })?.razorpayPaymentId}
              orderAmount={order.amount || undefined}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  return {
    description: `Order details for order ${id}.`,
    openGraph: mergeOpenGraph({
      title: `Order ${id}`,
      url: `/orders/${id}`,
    }),
    title: `Order ${id}`,
  }
}
