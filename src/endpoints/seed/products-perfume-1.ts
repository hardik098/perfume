import type { Category, Media } from '@/payload-types'
import { RequiredDataFromCollectionSlug } from 'payload'

type ProductArgs = {
  galleryImage: Media
  metaImage: Media
  categories: Category[]
}

// Luxury White Oud EDP Perfume
export const productPerfume1Data: (args: ProductArgs) => RequiredDataFromCollectionSlug<'products'> = ({
  galleryImage,
  metaImage,
  categories,
}) => {
  return {
    meta: {
      title: 'White Oud EDP Perfume - 100ml | Premium Luxury Fragrance',
      image: metaImage,
      description:
        'Experience pure luxury with our White Oud EDP Perfume. A sophisticated blend of oud, rose, and saffron creating an unforgettable scent. 100ml bottle.',
    },
    _status: 'published',
    layout: [],
    categories: categories,
    title: 'White Oud EDP Perfume - 100ml',
    slug: 'white-oud-edp-perfume-100ml',
    shortDescription: 'Luxury unisex fragrance with notes of oud, rose, and saffron. Long-lasting premium quality.',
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
                text: 'Indulge in the opulence of our White Oud EDP Perfume, a masterpiece of Middle Eastern perfumery. This unisex fragrance opens with fresh citrus top notes, evolves into a heart of luxurious rose and saffron, and settles into a rich base of oud wood and amber. Perfect for special occasions or when you want to make a statement.',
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
    priceInUSD: 54900, // ₹549
    originalPrice: 94900, // ₹949 (42% off)
    inventory: 50,
    productType: 'perfume',
    gender: 'unisex',
    occasions: [
      { name: 'Wedding' },
      { name: 'Party' },
      { name: 'Formal Event' },
      { name: 'Date Night' },
    ],
    badges: [
      { text: 'BESTSELLER', type: 'bestseller', color: 'green' },
      { text: '42% OFF', type: 'sale', color: 'red' },
    ],
    perfumeNotes: [
      {
        name: 'Bergamot',
        description: 'Fresh and uplifting citrus opening',
        intensity: 'top',
      },
      {
        name: 'Rose',
        description: 'Rich and elegant floral heart',
        intensity: 'middle',
      },
      {
        name: 'Saffron',
        description: 'Spicy and exotic middle note',
        intensity: 'middle',
      },
      {
        name: 'Oud',
        description: 'Rare and luxurious base wood',
        intensity: 'base',
      },
      {
        name: 'Amber',
        description: 'Warm and sensual base',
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
                text: '✓ Long-lasting fragrance (8-10 hours)',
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
                text: '✓ Premium quality ingredients',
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
                text: '✓ Unisex fragrance for all',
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
    howToUse: {
      root: {
        children: [
          {
            children: [
              {
                detail: 0,
                format: 0,
                mode: 'normal',
                style: '',
                text: 'Apply to pulse points: wrists, neck, and behind ears.',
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
                text: 'Spray 2-3 times for optimal longevity.',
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
    features: [
      {
        title: 'Long-lasting',
        description: 'Stays for 8-10 hours',
        icon: '⏱️',
      },
      {
        title: 'Premium Quality',
        description: 'Imported ingredients',
        icon: '⭐',
      },
      {
        title: 'Elegant Packaging',
        description: 'Luxury gift box',
        icon: '🎁',
      },
    ],
    averageRating: 4.8,
    reviewCount: 126,
    featured: true,
  }
}


