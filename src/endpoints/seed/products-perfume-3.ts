import type { Category, Media } from '@/payload-types'
import { RequiredDataFromCollectionSlug } from 'payload'

type ProductArgs = {
  galleryImage: Media
  metaImage: Media
  categories: Category[]
}

// Ocean Breeze Eau de Toilette
export const productPerfume3Data: (args: ProductArgs) => RequiredDataFromCollectionSlug<'products'> = ({
  galleryImage,
  metaImage,
  categories,
}) => {
  return {
    meta: {
      title: 'Ocean Breeze EDT - 100ml | Fresh Aquatic Fragrance for Men',
      image: metaImage,
      description:
        'Fresh and invigorating Eau de Toilette with aquatic notes. Perfect for daily wear and summer occasions.',
    },
    _status: 'published',
    layout: [],
    categories: categories,
    title: 'Ocean Breeze EDT - 100ml',
    slug: 'ocean-breeze-edt-100ml',
    shortDescription: 'Fresh aquatic fragrance perfect for daily wear. Invigorating and long-lasting.',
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
                text: 'Feel the freshness of the ocean with our Ocean Breeze EDT. This invigorating fragrance captures the essence of a seaside breeze with notes of water lilies, bergamot, and crisp marine air. Light, fresh, and perfect for everyday wear, this Eau de Toilette is ideal for the modern man who appreciates clean, energetic scents.',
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
    priceInUSD: 12900, // ₹129
    originalPrice: 19900, // ₹199 (35% off)
    inventory: 100,
    productType: 'perfume',
    gender: 'men',
    occasions: [
      { name: 'Daily Wear' },
      { name: 'Office' },
      { name: 'Casual Outing' },
      { name: 'Beach' },
    ],
    badges: [
      { text: 'LIMITED', type: 'limited', color: 'purple' },
      { text: '35% OFF', type: 'sale', color: 'red' },
    ],
    perfumeNotes: [
      {
        name: 'Bergamot',
        description: 'Fresh citrus opening',
        intensity: 'top',
      },
      {
        name: 'Water Lily',
        description: 'Aquatic floral note',
        intensity: 'middle',
      },
      {
        name: 'Marine Notes',
        description: 'Fresh ocean breeze',
        intensity: 'middle',
      },
      {
        name: 'Ambergris',
        description: 'Smooth ocean base',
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
                text: '✓ Fresh and energizing',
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
                text: '✓ Perfect for daily use',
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
    averageRating: 4.4,
    reviewCount: 203,
  }
}
