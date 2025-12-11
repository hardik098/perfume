'use client'

import { Button } from '@/components/ui/button'
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/providers/Auth'
import { Heart, LogIn, LogOut, MapPin, ShoppingBag, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/**
 * Account menu component for header
 * Uses Sheet component (same as Cart) for consistency
 * Shows login button when not authenticated
 * Shows account sheet when authenticated
 */
export function AccountMenu() {
  const { user, openAuthModal, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  // Close sheet when pathname changes
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    try {
      setIsOpen(false)
      await logout()
      router.push('/')
    } catch (_error) {
      // Logout error is handled by the logout function itself
    }
  }

  // If user is not logged in, show login button
  if (!user) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => openAuthModal({ mode: 'login' })}
        className="flex items-center gap-2"
      >
        <LogIn className="h-4 w-4" />
        <span className="hidden sm:inline">Login</span>
      </Button>
    )
  }

  // If user is logged in, show account sheet
  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">
            {user.firstName || user.contactNumber || 'Account'}
          </span>
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle>My Account</SheetTitle>
          <SheetDescription>
            {user.contactNumber ? (
              <p className="text-sm text-muted-foreground">{user.contactNumber}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Manage your account settings</p>
            )}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-2 py-4">
          <Button asChild variant="ghost" className="w-full justify-start">
            <Link href="/account" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>
          </Button>

          <Button asChild variant="ghost" className="w-full justify-start">
            <Link href="/account/orders" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>Orders</span>
            </Link>
          </Button>

          <Button asChild variant="ghost" className="w-full justify-start">
            <Link href="/account/wishlist" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span>Wishlist</span>
            </Link>
          </Button>

          <Button asChild variant="ghost" className="w-full justify-start">
            <Link href="/account/addresses" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>Addresses</span>
            </Link>
          </Button>

          <div className="mt-4 pt-4 border-t">
            <Button 
              onClick={handleLogout}
              variant="outline" 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
