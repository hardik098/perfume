'use client'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import Link from 'next/link'
import { Suspense } from 'react'

import type { Header } from 'src/payload-types'
import { AccountMenu } from './AccountMenu'
import { MobileMenu } from './MobileMenu'

import { cn } from '@/utilities/cn'
import { usePathname } from 'next/navigation'

type Props = {
  header: Header
}

export function HeaderClient({ header }: Props) {
  const menu = header.navItems || []
  const pathname = usePathname()

  return (
    <div className="sticky top-0 z-50 border-b bg-white text-gray-900 border-gray-200 shadow-sm">
      <nav className="flex items-center justify-between container py-3 md:py-4">
        {/* Mobile Menu */}
        <div className="block flex-none md:hidden">
          <Suspense fallback={null}>
            <MobileMenu menu={menu} />
          </Suspense>
        </div>

        {/* Logo - Center on mobile, left on desktop */}
        <div className="flex items-center gap-6 md:w-1/3">
          <Link className="flex items-center font-bold text-xl text-primary" href="/">
            {header.logo && typeof header.logo === 'object' ? (
              <Media
                resource={header.logo}
                className="h-8 w-auto mr-2"
                imgClassName="h-8 w-auto object-contain"
              />
            ) : null}
            {header.companyName && (
              <span className={header.logo && typeof header.logo === 'object' ? 'hidden md:inline' : ''}>
                {header.companyName}
              </span>
            )}
          </Link>
        </div>

        {/* Desktop Navigation - Center */}
        <div className="hidden md:flex md:w-1/3 justify-center">
          <ul className="flex gap-6 text-sm items-center">
            {/* CMS menu items */}
            {menu.map((item) => (
              <li key={item.id} className="relative group">
                <CMSLink
                  {...item.link}
                  size={'clear'}
                  className={cn(
                    'font-semibold uppercase tracking-wider text-xs transition-colors',
                    item.link.url && item.link.url !== '/' && pathname.includes(item.link.url)
                      ? 'text-primary'
                      : 'text-gray-700 hover:text-primary'
                  )}
                  appearance="link"
                />
                {item.megaMenu && item.subCategories && item.subCategories.length > 0 && (
                  <div className="absolute top-full left-0 w-64 bg-white shadow-xl border border-gray-200 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 mt-2">
                    <div className="p-4">
                      <ul className="space-y-2">
                        {item.subCategories.map((subItem) => (
                          <li key={subItem.id}>
                            <CMSLink
                              {...subItem.link}
                              className="block px-3 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-primary rounded transition-colors"
                              appearance="link"
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Account and Cart - Right */}
        <div className="flex justify-end md:w-1/3 gap-3 items-center">
          <AccountMenu />
          <Suspense fallback={<OpenCartButton />}>
            <Cart />
          </Suspense>
        </div>
      </nav>
    </div>
  )
}
