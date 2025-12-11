import { seedData } from '@/endpoints/seed/seedData'
import config from '@payload-config'
import { headers } from 'next/headers'
import { createLocalReq, getPayload } from 'payload'

export const maxDuration = 60

const SEED_ENABLED = process.env.ENABLE_SEED_ENDPOINTS === 'true' || process.env.NODE_ENV !== 'production'

export async function POST(): Promise<Response> {
  if (!SEED_ENABLED) {
    return new Response('Not Found', { status: 404 })
  }

  const payload = await getPayload({ config })
  const requestHeaders = await headers()

  const { user } = await payload.auth({ headers: requestHeaders })

  if (!user) {
    return new Response('Action forbidden.', { status: 403 })
  }

  try {
    const payloadReq = await createLocalReq({ user }, payload)

    await seedData({ payload, req: payloadReq })

    return Response.json({ success: true })
  } catch (e) {
    payload.logger.error({ err: e, message: 'Error seeding data' })
    return new Response('Error seeding data.', { status: 500 })
  }
}

