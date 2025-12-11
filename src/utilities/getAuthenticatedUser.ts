
import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/**
 * Get authenticated user from request headers
 * Redirects to login if not authenticated
 */
export async function getAuthenticatedUser(redirectMessage?: string) {
  const headersList = await headers()
  const customerUser = await getCustomerFromRequest(headersList)

  if (!customerUser) {
    const message = redirectMessage || 'Please login to access this page.'
    redirect(`/login?warning=${encodeURIComponent(message)}`)
  }

  const payload = await getPayload({ config: configPromise })

  return { user: customerUser, payload }
}

