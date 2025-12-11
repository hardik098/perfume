'use client'

import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { ProductItem } from '@/components/ProductItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { httpRequest } from '@/lib/http-client'
import { useAuth } from '@/providers/Auth'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useState } from 'react'

import { CheckoutAddressSection } from '@/components/checkout/CheckoutAddressSection'
import { FormItem } from '@/components/forms/FormItem'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Checkbox } from '@/components/ui/checkbox'
import { useRazorpay } from '@/hooks/useRazorpay'
import { Address } from '@/payload-types'
import { useAddresses, useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { toast } from 'sonner'

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth()
  const router = useRouter()
  const { cart, clearCart } = useCart()
  const { openRazorpay, isLoaded: isRazorpayLoaded } = useRazorpay()
  const [error, setError] = useState<null | string>(null)
  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isProcessingOrder, setProcessingOrder] = useState(false)

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const canCreateOrder = Boolean(
    (email || user) && billingAddress && (billingAddressSameAsShipping || shippingAddress),
  )

  // Prefill default address if available
  useEffect(() => {
    if (!shippingAddress && addresses && addresses.length > 0) {
      const defaultAddress = addresses[0]
      if (defaultAddress) {
        setBillingAddress(defaultAddress)
      }
    }
  }, [addresses, shippingAddress])

  const createOrderAndTransaction = useCallback(async () => {
    if (!cart || !cart.items || !cart.items.length) {
      toast.error('Your cart is empty.')
      return
    }

    if (!isRazorpayLoaded) {
      toast.error('Payment system is loading. Please try again.')
      return
    }

    setProcessingOrder(true)
    setError(null)

    try {
      // Create Razorpay order via API
      const orderData = await httpRequest<{
        success: boolean
        orderId: string
        razorpayOrderId: string
        amount: number
        currency: string
        keyId: string
      }>({
        method: 'POST',
        path: '/api/razorpay/create-order',
        credentials: 'include',
        body: {
          amount: cart.subtotal || 0,
          currency: 'INR',
          cartItems: cart.items,
          billingAddress: billingAddress,
          shippingAddress: billingAddressSameAsShipping ? billingAddress : shippingAddress,
          email: email || user?.contactNumber || undefined,
        },
      })

      if (!orderData.success) {
        throw new Error('Failed to create order')
      }

      // Get customer details for Razorpay
      const customerEmail = email || user?.contactNumber || ''
      const customerName = 'Customer'
      const customerContact = user?.contactNumber || (typeof billingAddress?.phone === 'string' ? billingAddress.phone : '') || ''

      // Open Razorpay payment modal
      openRazorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'JI Perfumes',
        description: 'Purchase Order',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerContact,
        },
        theme: {
          color: '#000000',
        },
        handler: async (response) => {
          // Payment successful - verify payment
          try {
            const verifyData = await httpRequest<{
              success: boolean
              orderId: string
              transactionId: string
            }>({
              method: 'POST',
              path: '/api/razorpay/verify-payment',
              credentials: 'include',
              body: {
                orderId: orderData.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            })

            if (verifyData.success) {
              // Clear cart after successful payment
              clearCart()

              toast.success('Payment successful! Your order has been placed.')

              // Redirect to order confirmation
              setTimeout(() => {
                router.push(`/account/orders/${orderData.orderId}${email ? `?email=${encodeURIComponent(email)}` : ''}`)
              }, 500)
            } else {
              throw new Error('Payment verification failed')
            }
          } catch (verifyError) {
            const errorMessage = verifyError instanceof Error ? verifyError.message : 'Payment verification failed'
            setError(errorMessage)
            toast.error(errorMessage)
            setProcessingOrder(false)
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingOrder(false)
            toast.info('Payment cancelled')
          },
        },
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create order'
      setError(errorMessage)
      toast.error(errorMessage)
      setProcessingOrder(false)
    }
  }, [
    cart,
    user,
    email,
    billingAddress,
    shippingAddress,
    billingAddressSameAsShipping,
    router,
    clearCart,
    openRazorpay,
    isRazorpayLoaded,
  ])

  if (cartIsEmpty && isProcessingOrder) {
    return (
      <div className="py-12 w-full items-center justify-center">
        <div className="prose dark:prose-invert text-center max-w-none self-center mb-8">
          <p>Processing your order...</p>
        </div>
        <LoadingSpinner />
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="prose dark:prose-invert py-12 w-full items-center">
        <p>Your cart is empty.</p>
        <Link href="/search">Continue shopping?</Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-stretch justify-stretch my-8 md:flex-row grow gap-10 md:gap-6 lg:gap-8">
      <div className="basis-full lg:basis-2/3 flex flex-col gap-8 justify-stretch">
        <h2 className="font-medium text-3xl">Contact</h2>
        {!user && (
          <div className=" bg-accent dark:bg-black rounded-lg p-4 w-full flex items-center">
            <div className="prose dark:prose-invert">
              <Button asChild className="no-underline text-inherit" variant="outline">
                <Link href="/login">Log in</Link>
              </Button>
              <p className="mt-0">
                <span className="mx-2">or</span>
                <Link href="/create-account">create an account</Link>
              </p>
            </div>
          </div>
        )}
        {user ? (
          <div className="bg-accent dark:bg-card rounded-lg p-4 ">
            <div>
              <p>{user.contactNumber}</p>{' '}
              <p>
                Not you?{' '}
                <Link className="underline" href="/logout">
                  Log out
                </Link>
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-accent dark:bg-black rounded-lg p-4 ">
            <div>
              <p className="mb-4">Enter your email to checkout as a guest.</p>

              <FormItem className="mb-6">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  disabled={!emailEditable}
                  id="email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                />
              </FormItem>

              <Button
                disabled={!email || !emailEditable}
                onClick={(e) => {
                  e.preventDefault()
                  setEmailEditable(false)
                }}
                variant="default"
              >
                Continue as guest
              </Button>
            </div>
          </div>
        )}

        <h2 className="font-medium text-3xl">Address</h2>

        <CheckoutAddressSection
          address={billingAddress}
          setAddress={setBillingAddress}
          user={user}
          email={email}
          emailEditable={emailEditable}
          label="Billing"
          disabled={isProcessingOrder}
        />

        <div className="flex gap-4 items-center">
          <Checkbox
            id="shippingTheSameAsBilling"
            checked={billingAddressSameAsShipping}
            disabled={isProcessingOrder || (!user && (!email || Boolean(emailEditable)))}
            onCheckedChange={(state) => {
              setBillingAddressSameAsShipping(state as boolean)
            }}
          />
          <Label htmlFor="shippingTheSameAsBilling">Shipping is the same as billing</Label>
        </div>

        {!billingAddressSameAsShipping && (
          <CheckoutAddressSection
            address={shippingAddress}
            setAddress={setShippingAddress}
            user={user}
            email={email}
            emailEditable={emailEditable}
            label="Shipping"
            disabled={isProcessingOrder}
            description="Please select a shipping address."
          />
        )}

        <Button
          className="self-start"
          disabled={!canCreateOrder || isProcessingOrder || !isRazorpayLoaded}
          onClick={(e) => {
            e.preventDefault()
            void createOrderAndTransaction()
          }}
        >
          {isProcessingOrder ? 'Processing...' : !isRazorpayLoaded ? 'Loading Payment...' : 'Proceed to Payment'}
        </Button>

        {error && (
          <div className="my-8">
            <Message error={error} />
            <Button
              onClick={(e) => {
                e.preventDefault()
                setError(null)
              }}
              variant="default"
            >
              Try again
            </Button>
          </div>
        )}
      </div>

      {!cartIsEmpty && (
        <div className="basis-full lg:basis-1/3 lg:pl-8 p-8 border-none bg-primary/5 flex flex-col gap-8 rounded-lg">
          <h2 className="text-3xl font-medium">Your cart</h2>
          {cart?.items?.map((item) => {
            if (typeof item.product === 'object' && item.product && item.quantity) {
              const variant = typeof item.variant === 'object' && item.variant ? item.variant : undefined
              const currency = cart.currency || undefined
              return (
                <ProductItem
                  key={item.id}
                  product={item.product}
                  variant={variant}
                  quantity={item.quantity}
                  currencyCode={currency}
                />
              )
            }
            return null
          })}
          <hr />
          <div className="flex justify-between items-center gap-2">
            <span className="uppercase">Total</span>{' '}
            <Price className="text-3xl font-medium" amount={cart.subtotal || 0} />
          </div>
        </div>
      )}
    </div>
  )
}

