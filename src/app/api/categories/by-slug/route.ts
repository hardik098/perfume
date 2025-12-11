import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')

    if (!slug) {
      return NextResponse.json({ message: 'slug is required' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'categories',
      where: {
        slug: { equals: slug },
      },
      limit: 1,
    })

    const doc = result?.docs?.[0] ?? null
    return NextResponse.json({ doc })
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}


