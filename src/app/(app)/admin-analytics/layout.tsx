import type { ReactNode } from 'react'

import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'

export default async function AdminAnalyticsLayout({ children }: { children: ReactNode }) {
  // Check if user is admin, redirect if not
  await getAuthenticatedAdmin()

  return <>{children}</>
}

