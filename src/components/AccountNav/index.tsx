'use client'

import { useAccountCounts } from '@/hooks/useAccountCounts'
import clsx from 'clsx'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = {
  className?: string
  user?: { id?: string }
}

export const AccountNav: React.FC<Props> = ({ className, user }) => {
  const pathname = usePathname()
  
  // Centralized query hook for account counts
  const { data: counts = {
    addresses: 0,
    orders: 0,
    wishlist: 0,
  } } = useAccountCounts({
    enabled: !!user?.id,
  })

  const menuItems = [
    {
      href: '/account',
      label: 'Profile',
      count: null,
      active: pathname === '/account' || pathname === '/account/'
    },
    {
      href: '/account/addresses',
      label: 'Address',
      count: counts.addresses,
      active: pathname === '/account/addresses'
    },
    {
      href: '/account/orders',
      label: 'Orders', 
      count: counts.orders,
      active: pathname === '/account/orders'
    },
    {
      href: '/account/top-ordered',
      label: 'Top Ordered Products',
      count: null,
      active: pathname === '/account/top-ordered'
    },
    {
      href: '/account/wishlist',
      label: 'My Wishlist',
      count: counts.wishlist,
      active: pathname === '/account/wishlist'
    }
  ]

  return (
    <div className={clsx('bg-[rgb(32,2,100)] text-white', className)}>
      <ul className="w-full">
        {menuItems.map((item) => (
          <li key={item.href} className="w-full">
            <Link
              href={item.href}
              className={clsx(
                'flex items-center justify-between w-full py-3 px-4 transition-colors hover:bg-[rgba(100,60,180,0.3)]',
                {
                  'bg-[rgba(100,60,180,0.3)]': item.active
                }
              )}
            >
              <span className="text-white text-sm font-normal">{item.label}</span>
              {item.count !== null && item.count !== undefined && (
                <span className="bg-[rgba(80,40,150,0.8)] text-white text-xs px-2.5 py-1 rounded-full border border-white">
                  {item.count}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="w-full">
        <Link
          href="/logout"
          className="flex items-center w-full py-3 px-4 transition-colors text-white text-sm font-normal hover:bg-[rgba(100,60,180,0.3)]"
        >
          Log Out
        </Link>
      </div>
    </div>
  )
}
