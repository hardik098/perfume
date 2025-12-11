import { ProductGridItem } from '@/components/ProductGridItem'
import { cn } from '@/utilities/cn'
import React from 'react'

import type { Product } from '@/payload-types'

export type Props = {
  posts: Product[]
}

export const CollectionArchive: React.FC<Props> = (props) => {
  const { posts } = props

  return (
    <div className={cn('container')}>
      <div>
        {/* Mobile: Horizontal scrollable, Desktop: Grid */}
        <div className="overflow-x-auto sm:overflow-x-visible -mx-4 sm:mx-0 px-4 sm:px-0">
          <div className="flex sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {posts?.map((product, index) => {
              if (typeof product === 'object' && product !== null) {
                return (
                  <div key={product.id || index} className="min-w-[240px] sm:min-w-0 w-[240px] sm:w-auto">
                    <ProductGridItem product={product} />
                  </div>
                )
              }

              return null
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
