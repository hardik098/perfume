import type { Payload, PayloadRequest } from 'payload'

import { GlobalSlug } from 'payload'
import { imageHatData } from './image-hat'
import { imageHero1Data } from './image-hero-1'

const globals: GlobalSlug[] = ['header', 'footer']

async function fetchFileByURL(url: string): Promise<{ name: string; data: Buffer; mimetype: string; size: number }> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}

export const seedPagesAndConfig = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding pages and configuration...')

  // Clear pages and globals
  payload.logger.info('— Clearing pages and globals...')

  for (const global of globals) {
    await payload.updateGlobal({
      slug: global,
      data: {
        navItems: [],
      },
      depth: 0,
      context: {
        disableRevalidate: true,
      },
    })
  }

  await payload.db.deleteMany({ collection: 'pages', req, where: {} })
  if (payload.collections['pages'].config.versions) {
    await payload.db.deleteVersions({ collection: 'pages', req, where: {} })
  }

  payload.logger.info('— Seeding media...')

  // Fetch images needed for pages
  const [imageHatBuffer, heroBuffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/hat-logo.png',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const imageHat = await payload.create({
    collection: 'media',
    data: imageHatData,
    file: imageHatBuffer,
  })

  const imageHero = await payload.create({
    collection: 'media',
    data: imageHero1Data,
    file: heroBuffer,
  })

  payload.logger.info('— Seeding home page with blocks...')

  // Create home page with default blocks
  await payload.create({
    collection: 'pages',
    depth: 0,
    data: {
      title: 'Home',
      slug: 'home',
      _status: 'published',
      layout: [
        {
          blockType: 'heroSlider',
          blockName: 'Hero Slider',
          slides: [
            {
              image: imageHero.id,
              link: '/shop',
            },
            {
              image: imageHero.id,
              link: '/products',
            },
          ],
          autoplay: true,
          autoplayInterval: 5000,
        },
        {
          blockType: 'bestsellers',
          blockName: 'Bestsellers',
          title: 'BESTSELLERS',
          subtitle: "Our customers' favorite fragrances",
          limit: 8,
          populateBy: 'badge',
        },
        {
          blockType: 'featuredCategories',
          blockName: 'Featured Categories',
          title: 'LUXURY CATEGORIES',
          subtitle: 'Explore our curated collections',
          limit: 6,
          populateBy: 'featured',
        },
        {
          blockType: 'newArrivals',
          blockName: 'New Arrivals',
          title: 'NEW ARRIVALS',
          subtitle: 'Discover our latest collection',
          limit: 8,
          populateBy: 'badge',
        },
      ],
      meta: {
        title: 'Home',
        description: 'Welcome to our luxury fragrance store',
        image: imageHat.id,
      },
    },
  })

  payload.logger.info('— Seeding globals...')

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: {
        logo: imageHat.id,
        companyName: 'Perfumes',
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Shop',
              url: '/shop',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Account',
              url: '/account',
            },
          },
        ],
      },
    }),
    payload.updateGlobal({
      slug: 'footer',
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Admin',
              url: '/admin',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Find my order',
              url: '/find-order',
            },
          },
        ],
      },
    }),
  ])

  payload.logger.info('Pages and configuration seeded successfully!')
}

