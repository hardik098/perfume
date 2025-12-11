import { ROUTES } from '@/lib/constants'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/**
 * Get authenticated admin user from request headers
 * Redirects to admin login if not authenticated or not an admin
 */
export async function getAuthenticatedAdmin(_redirectMessage?: string) {
  const headersList = await headers()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: headersList })
  
  const isAdmin = user && 'collection' in user && user.collection === 'admins'

  if (!isAdmin) {
    redirect(ROUTES.ADMIN)
  }

  return { user, payload }
}

