import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function ProductGridItemSkeleton() {
  return (
    <Card className="overflow-hidden border-gray-200">
      {/* Image Skeleton */}
      <Skeleton className="aspect-square w-full" />

      {/* Product Info Skeleton */}
      <CardContent className="p-4 space-y-2.5">
        {/* Badge */}
        <Skeleton className="h-5 w-20" />

        {/* Title */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        {/* Rating */}
        <Skeleton className="h-4 w-32" />

        {/* Price */}
        <div className="flex items-baseline gap-2 pt-1">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* Button */}
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <ProductGridItemSkeleton key={i} />
      ))}
    </>
  )
}



