import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const page = Number(searchParams.get('page') ?? '1')
    const sort = searchParams.get('sort') ?? undefined
    const productType = searchParams.get('productType') ?? undefined
    const gender = searchParams.get('gender') ?? undefined

    if (!categoryId) {
      return NextResponse.json({ message: 'categoryId is required' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'products',
      draft: false,
      overrideAccess: false,
      limit: 12,
      page,
      select: {
        title: true,
        slug: true,
        gallery: true,
        categories: true,
        priceInUSD: true,
        originalPrice: true,
        productType: true,
        gender: true,
        occasions: true,
        productCollection: true,
        badges: true,
        averageRating: true,
        reviewCount: true,
        updatedAt: true,
        createdAt: true,
      },
      where: {
        and: [
          { _status: { equals: 'published' } },
          { categories: { contains: categoryId } },
          ...(productType ? [{ productType: { equals: productType } }] : []),
          ...(gender ? [{ gender: { equals: gender } }] : []),
        ],
      },
      ...(sort ? { sort } : { sort: 'title' }),
    })

    return NextResponse.json(result)
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}


