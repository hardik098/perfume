'use client'

import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

type Props = {
  children: React.ReactNode
}

export function ConditionalHeader({ children }: Props) {
  const pathname = usePathname()
  
  // Hide header on admin-analytics route
  if (pathname?.startsWith('/admin-analytics')) {
    return null
  }
  
  return (
    <Suspense fallback={null}>
      {children}
    </Suspense>
  )
}

