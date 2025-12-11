import { OrderStatus as StatusOptions } from '@/payload-types'
import { cn } from '@/utilities/cn'

type Props = {
  status: StatusOptions
  className?: string
}

export const OrderStatus: React.FC<Props> = ({ status, className }) => {
  if (!status) return null

  // Type assertion to allow new status values
  const statusValue = status as string

  return (
    <div
      className={cn(
        'text-xs tracking-[0.1em] font-mono uppercase py-1 px-3 rounded w-fit',
        className,
        {
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200': statusValue === 'pending',
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200': statusValue === 'processing',
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200': statusValue === 'completed',
          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200': statusValue === 'cancelled',
          'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200': statusValue === 'refunded',
          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200': statusValue === 'shipped',
          'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200': statusValue === 'delivered',
        },
      )}
    >
      {statusValue}
    </div>
  )
}
