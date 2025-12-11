import type { Category, Media } from '@/payload-types'
import { RequiredDataFromCollectionSlug } from 'payload'

type ProductArgs = {
  galleryImage: Media
  metaImage: Media
  categories: Category[]
}

// Midnight Rose Attar Perfume
export const productPerfume2Data: (args: ProductArgs) => RequiredDataFromCollectionSlug<'products'> = ({
  galleryImage,
  metaImage,
  categories,
}) => {
  return {
    meta: {
      title: 'Midnight Rose Attar - 50ml | Pure Concentrated Perfume',
      image: metaImage,
      description:
        'A concentrated attar perfume featuring dark roses and musk. Long-lasting traditional fragrance in an elegant 50ml bottle.',
    },
    _status: 'published',
    layout: [],
    categories: categories,
    title: 'Midnight Rose Attar - 50ml',
    slug: 'midnight-rose-attar-50ml',
    shortDescription: 'Concentrated attar with dark roses and musk. Traditional, long-lasting fragrance.',
    description: {
      root: {
        children: [
          {
            children: [
              {
                detail: 0,
                format: 0,
                mode: 'normal',
                style: '',
                text: 'Discover the timeless elegance of Midnight Rose Attar, a concentrated perfume oil that pays homage to traditional perfumery. Rich dark rose petals are blended with precious musk, creating a deep, intoxicating scent that lingers on your skin for hours. This 50ml bottle contains pure, concentrated fragrance oil – a little goes a long way.',
                type: 'text',
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            type: 'paragraph',
            version: 1,
            textFormat: 0,
            textStyle: '',
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        type: 'root',
        version: 1,
      },
    },
    gallery: [{ image: galleryImage }],
    enableVariants: false,
    priceInUSDEnabled: true,
    priceInUSD: 39900, // ₹399
    originalPrice: 59900, // ₹599 (33% off)
    inventory: 75,
    productType: 'perfume',
    gender: 'women',
    occasions: [
      { name: 'Romantic Date' },
      { name: 'Evening Party' },
      { name: 'Wedding' },
      { name: 'Anniversary' },
    ],
    badges: [
      { text: 'NEW', type: 'new', color: 'blue' },
      { text: '33% OFF', type: 'sale', color: 'orange' },
    ],
    perfumeNotes: [
      {
        name: 'Dark Rose',
        description: 'Deep, rich rose petals',
        intensity: 'top',
      },
      {
        name: 'Jasmine',
        description: 'Floral and intoxicating',
        intensity: 'middle',
      },
      {
        name: 'Musk',
        description: 'Animalic and sensual base',
        intensity: 'base',
      },
    ],
    keyBenefits: {
      root: {
        children: [
          {
            children: [
              {
                detail: 0,
                format: 0,
                mode: 'normal',
                style: '',
                text: '✓ Concentrated formula - lasts 12+ hours',
                type: 'text',
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            type: 'paragraph',
            version: 1,
            textFormat: 0,
            textStyle: '',
          },
          {
            children: [
              {
                detail: 0,
                format: 0,
                mode: 'normal',
                style: '',
                text: '✓ Traditional attar formulation',
                type: 'text',
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            type: 'paragraph',
            version: 1,
            textFormat: 0,
            textStyle: '',
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        type: 'root',
        version: 1,
      },
    },
    averageRating: 4.6,
    reviewCount: 89,
    featured: true,
  }
}
