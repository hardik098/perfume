import type { Category, Media } from '@/payload-types'
import { RequiredDataFromCollectionSlug } from 'payload'

type ProductArgs = {
  galleryImage: Media
  metaImage: Media
  categories: Category[]
}

// Royal Oud Premium Gift Set
export const productPerfume4Data: (args: ProductArgs) => RequiredDataFromCollectionSlug<'products'> = ({
  galleryImage,
  metaImage,
  categories,
}) => {
  return {
    meta: {
      title: 'Royal Oud Premium Gift Set - EDP 50ml + Body Lotion | Luxury Collection',
      image: metaImage,
      description:
        'Premium gift set featuring Royal Oud EDP 50ml and matching body lotion. Luxurious oud fragrance in an elegant presentation box.',
    },
    _status: 'published',
    layout: [],
    categories: categories,
    title: 'Royal Oud Premium Gift Set',
    slug: 'royal-oud-premium-gift-set',
    shortDescription: 'Premium gift set with Royal Oud EDP and body lotion. Luxury packaging.',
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
                text: 'Indulge in the ultimate luxury experience with our Royal Oud Premium Gift Set. This exquisite collection includes a 50ml Royal Oud EDP perfume and a 200ml matching body lotion. Both products feature the same decadent oud and amber blend, creating a layered fragrance experience. Housed in an elegant gold-accented presentation box, this set makes the perfect gift for someone special or a luxurious treat for yourself.',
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
    priceInUSD: 79900, // ₹799
    originalPrice: 129900, // ₹1,299 (38% off)
    inventory: 30,
    productType: 'gift_set',
    gender: 'unisex',
    occasions: [
      { name: 'Wedding Gift' },
      { name: 'Anniversary' },
      { name: 'Birthday' },
      { name: 'Festival' },
    ],
    badges: [
      { text: 'EXCLUSIVE', type: 'exclusive', color: 'purple' },
      { text: '38% OFF', type: 'sale', color: 'red' },
    ],
    perfumeNotes: [
      {
        name: 'Saffron',
        description: 'Spicy top note',
        intensity: 'top',
      },
      {
        name: 'Oud Wood',
        description: 'Rare and luxurious middle',
        intensity: 'middle',
      },
      {
        name: 'Amber',
        description: 'Warm base note',
        intensity: 'base',
      },
      {
        name: 'Vanilla',
        description: 'Sweet finish',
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
                text: '✓ EDP 50ml + Body Lotion 200ml',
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
                text: '✓ Luxury presentation box',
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
                text: '✓ Perfect gift option',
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
    averageRating: 4.9,
    reviewCount: 67,
    featured: true,
  }
}

