'use client'

import { Button } from '@/components/ui/button'
import type { Product, Variant } from '@/payload-types'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import clsx from 'clsx'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
type Props = {
  product: Product
  quantity?: number
}

export function AddToCart({ product, quantity = 1 }: Props) {
  const { addItem, cart } = useCart()
  const searchParams = useSearchParams()
  const [isAdding, setIsAdding] = useState(false)

  const selectedVariant = useMemo<Variant | undefined>(() => {
    const variants = product.variants?.docs || []
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')

      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }
    }

    return undefined
  }, [product.enableVariants, product.variants?.docs, searchParams])

  const addToCart = useCallback(
    (e: React.FormEvent<HTMLButtonElement>) => {
      e.preventDefault()

      // Prevent multiple clicks
      if (isAdding) {
        return
      }

      setIsAdding(true)

      // Add items one by one if quantity > 1
      const addItems = async () => {
        try {
          for (let i = 0; i < quantity; i++) {
            await addItem({
              product: product.id,
              variant: selectedVariant?.id ?? undefined,
            })
          }
          toast.success(`${quantity} item${quantity > 1 ? 's' : ''} added to cart.`)
        } catch (error) {
          console.error('Error adding to cart:', error)
          toast.error('Failed to add item to cart. Please try again.')
        } finally {
          setIsAdding(false)
        }
      }

      addItems()
    },
    [addItem, product, selectedVariant, quantity, isAdding],
  )

  const disabled = useMemo<boolean>(() => {
    const existingItem = cart?.items?.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product
      const variantID = item.variant
        ? typeof item.variant === 'object'
          ? item.variant?.id
          : item.variant
        : undefined

      if (productID === product.id) {
        if (product.enableVariants) {
          return variantID === selectedVariant?.id
        }
        return true
      }
    })

    if (existingItem) {
      const existingQuantity = existingItem.quantity

      if (product.enableVariants) {
        return existingQuantity >= (selectedVariant?.inventory || 0)
      }
      return existingQuantity >= (product.inventory || 0)
    }

    if (product.enableVariants) {
      if (!selectedVariant) {
        return true
      }

      if (selectedVariant.inventory === 0) {
        return true
      }
    } else {
      if (product.inventory === 0) {
        return true
      }
    }

    return false
  }, [selectedVariant, cart?.items, product])

  return (
    <Button
      aria-label="Add to cart"
      variant={'outline'}
      className={clsx('w-full py-3 text-lg font-semibold', {
        'hover:opacity-90': true,
      })}
      disabled={disabled || isAdding}
      onClick={addToCart}
      type="submit"
    >
      {isAdding ? 'Adding...' : 'Add To Cart'}
    </Button>
  )
}
