'use client'

import type { CartItem } from '@/components/Cart'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import clsx from 'clsx'
import { XIcon } from 'lucide-react'
import React, { useState } from 'react'

export function DeleteItemButton({ item }: { item: CartItem }) {
  const { removeItem } = useCart()
  const itemId = item.id
  const [isDeleting, setIsDeleting] = useState(false)

  return (
    <form>
      <button
        aria-disabled={!itemId || isDeleting}
        aria-label="Remove cart item"
        className={clsx(
          'ease hover:cursor-pointer flex h-[17px] w-[17px] items-center justify-center rounded-full bg-neutral-500 transition-all duration-200',
          {
            'cursor-not-allowed px-0 opacity-50': !itemId || isDeleting,
          },
        )}
        disabled={!itemId || isDeleting}
        onClick={(e: React.FormEvent<HTMLButtonElement>) => {
          e.preventDefault()
          if (itemId && !isDeleting) {
            setIsDeleting(true)
            try {
              removeItem(itemId)
            } finally {
              // Reset after a short delay
              setTimeout(() => setIsDeleting(false), 300)
            }
          }
        }}
        type="button"
      >
        <XIcon className="hover:text-accent-3 mx-[1px] h-4 w-4 text-white dark:text-black" />
      </button>
    </form>
  )
}
