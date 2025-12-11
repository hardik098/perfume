import { Media } from '@/components/Media'
import type { FeaturedCategoriesBlock as FeaturedCategoriesBlockProps } from '@/payload-types'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

export async function FeaturedCategoriesBlock({
  title = 'LUXURY CATEGORIES',
  // subtitle = 'Explore our curated collections',
  limit = 6,
  populateBy = 'featured',
  selectedCategories,
}: FeaturedCategoriesBlockProps) {
  const payload = await getPayload({ config: configPromise })

  let categories

  if (populateBy === 'selection' && selectedCategories && Array.isArray(selectedCategories)) {
    const categoryIds = selectedCategories
      .map((c) => (typeof c === 'object' && c !== null ? c.id : c))
      .filter(Boolean)

    if (categoryIds.length > 0) {
      categories = await payload.find({
        collection: 'categories',
        draft: false,
        overrideAccess: false,
        limit: limit || 6,
        where: {
          id: {
            in: categoryIds,
          },
        },
        select: {
          title: true,
          slug: true,
          description: true,
          image: true,
        },
      })
    } else {
      categories = { docs: [] }
    }
  } else if (populateBy === 'featured') {
    categories = await payload.find({
      collection: 'categories',
      draft: false,
      overrideAccess: false,
      limit: limit || 6,
      where: {
        and: [
          {
            featured: {
              equals: true,
            },
          },
        ],
      },
      select: {
        title: true,
        slug: true,
        description: true,
        image: true,
      },
    })

    if (!categories.docs || categories.docs.length === 0) {
      categories = await payload.find({
        collection: 'categories',
        draft: false,
        overrideAccess: false,
        limit: limit || 6,
        select: {
          title: true,
          slug: true,
          description: true,
          image: true,
        },
      })
    }
  } else {
    categories = await payload.find({
      collection: 'categories',
      draft: false,
      overrideAccess: false,
      limit: limit || 6,
      select: {
        title: true,
        slug: true,
        description: true,
        image: true,
      },
    })
  }

  if (!categories.docs || categories.docs.length === 0) {
    return null
  }

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="!text-2xl !font-medium !text-black uppercase !tracking-widest">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {categories.docs.map((category) => (
            <Link
              key={category.id}
              href={`/shop/${category.slug}`}
              className="group flex flex-col items-center text-center w-[45%] sm:w-40 md:w-44 lg:w-48"
            >
              <div className="relative w-full aspect-square bg-gray-100 mb-3 overflow-hidden flex items-center justify-center rounded-md">
                {category.image && typeof category.image === 'object' ? (
                  <Media
                    resource={category.image}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover ![transition:transform_5000ms_ease-in-out] group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <span className="text-4xl">📦</span>
                  </div>
                )}
              </div>
              <h3 className="!text-sm !font-medium !text-black uppercase !tracking-widest">
                {category.title}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

