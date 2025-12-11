import { ProductGridItem } from '@/components/ProductGridItem'
import type { Product } from '@/payload-types'
import { cn } from '@/utilities/cn'
import React from 'react'

interface ProductGridProps {
  products: Product[]
  title?: string
  subtitle?: string
  className?: string
  columns?: 1 | 2 | 3 | 4 | 5 | 6
  showViewAll?: boolean
  viewAllUrl?: string
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  title,
  subtitle,
  className,
  columns = 4,
  showViewAll = false,
  viewAllUrl = '/shop',
}) => {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  }

  return (
    <div className={cn('container my-16', className)}>
      {(title || subtitle) && (
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {subtitle && <p className="text-lg text-gray-600">{subtitle}</p>}
        </div>
      )}
      
      {/* Mobile: Horizontal scrollable, Desktop: Grid */}
      <div className="overflow-x-auto sm:overflow-x-visible -mx-4 sm:mx-0 px-4 sm:px-0">
        <div className={cn(
          'flex sm:grid gap-6',
          'sm:gap-6',
          gridCols[columns]
        )}>
          {products.map((product) => (
            <div key={product.id} className="min-w-[240px] sm:min-w-0 w-[240px] sm:w-auto">
              <ProductGridItem product={product} />
            </div>
          ))}
        </div>
      </div>

      {showViewAll && (
        <div className="text-center mt-8">
          <a
            href={viewAllUrl}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-primary/90 transition-colors"
          >
            View All Products
          </a>
        </div>
      )}
    </div>
  )
}
