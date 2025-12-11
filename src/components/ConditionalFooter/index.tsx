'use client'

import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

type Props = {
  children: React.ReactNode
}

export function ConditionalFooter({ children }: Props) {
  const pathname = usePathname()
  
  // Hide footer on admin-analytics route
  if (pathname?.startsWith('/admin-analytics')) {
    return null
  }
  
  return (
    <Suspense fallback={null}>
      {children}
    </Suspense>
  )
}

