import { Media } from '@/components/Media'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

export async function FeaturedCategoriesSection() {
  const payload = await getPayload({ config: configPromise })

  const categories = await payload.find({
    collection: 'categories',
    draft: false,
    overrideAccess: false,
    limit: 6,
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
    return null
  }

  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="container">
        {/* Section Header - Black & White Style */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wide mb-2">
            LUXURY CATEGORIES
          </h2>
          <div className="w-16 h-1 bg-black mx-auto mb-4" />
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Explore our curated collections
          </p>
        </div>
        
        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.docs.map((category) => (
            <Link
              key={category.id}
              href={`/shop/${category.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative w-full aspect-square rounded-full overflow-hidden bg-gray-100 mb-3 group-hover:shadow-lg transition-all duration-300 border-2 border-transparent group-hover:border-black">
                {category.image && typeof category.image === 'object' ? (
                  <Media
                    resource={category.image}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    imgClassName="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-gray-100">
                    <span className="text-4xl">📦</span>
                  </div>
                )}
                {/* Subtle overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-black group-hover:text-gray-600 transition-colors uppercase tracking-wide">
                {category.title}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

