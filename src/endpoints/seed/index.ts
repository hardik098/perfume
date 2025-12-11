import type { CollectionSlug, File, GlobalSlug, Payload, PayloadRequest } from 'payload'

import { Transaction } from '@/payload-types'
import { contactFormData } from './contact-form'
import { contactPageData } from './contact-page'
import { homePageData } from './home'
import { imageHatData } from './image-hat'
import { imageHero1Data } from './image-hero-1'
import { imagePerfume1Data } from './image-perfume-1'
import { imagePerfume2Data } from './image-perfume-2'
import { imagePerfume3Data } from './image-perfume-3'
import { imagePerfume4Data } from './image-perfume-4'
import { productPerfume1Data } from './products-perfume-1'
import { productPerfume2Data } from './products-perfume-2'
import { productPerfume3Data } from './products-perfume-3'
import { productPerfume4Data } from './products-perfume-4'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'products',
  'forms',
  'form-submissions',
  'variants',
  'variantOptions',
  'variantTypes',
  'carts',
  'transactions',
  'addresses',
  'orders',
  'reviews',
  'users',
  'admins',
  'wishlists',
]

const categories = ['Perfumes', 'Attars', 'EDT', 'Gift Sets']

const globals: GlobalSlug[] = ['header', 'footer']

/**
 * Generate a random password for Payload compatibility
 * This password is never used - OTP-based auth doesn't require passwords
 */
function generateRandomPassword(): string {
  return crypto.getRandomValues(new Uint8Array(32))
    .reduce((acc, byte) => acc + byte.toString(16).padStart(2, '0'), '')
}

/**
 * Generate a dummy username from contact number for Payload compatibility
 */
function generateUsername(contactNumber: string): string {
  const phoneDigits = contactNumber.replace(/[^0-9]/g, '')
  return `user_${phoneDigits}`
}

const baseAddressUSData: Transaction['billingAddress'] = {
  title: 'Dr.',
  firstName: 'Otto',
  lastName: 'Octavius',
  phone: '1234567890',
  company: 'Oscorp',
  addressLine1: '123 Main St',
  addressLine2: 'Suite 100',
  city: 'New York',
  state: 'NY',
  postalCode: '10001',
  country: 'US',
}

const _baseAddressUKData: Transaction['billingAddress'] = {
  title: 'Mr.',
  firstName: 'Oliver',
  lastName: 'Twist',
  phone: '1234567890',
  addressLine1: '48 Great Portland St',
  city: 'London',
  postalCode: 'W1W 7ND',
  country: 'GB',
}

// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  // we need to clear the media directory before seeding
  // as well as the collections and globals
  // this is because while `yarn seed` drops the database
  // the custom `/api/seed` endpoint does not
  payload.logger.info(`— Clearing collections and globals...`)

  // clear the database
  // Update globals sequentially to avoid MongoDB write conflicts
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

  for (const collection of collections) {
    await payload.db.deleteMany({ collection, req, where: {} })
    if (payload.collections[collection].config.versions) {
      await payload.db.deleteVersions({ collection, req, where: {} })
    }
  }

  payload.logger.info(`— Seeding customer and customer data...`)

  payload.logger.info(`— Seeding media...`)

  // Using placeholder images - replace with actual perfume product images
  // Fetch URLs in smaller batches to avoid transaction conflicts
  const [imageHatBuffer, heroBuffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/hat-logo.png',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [perfume1Buffer, perfume2Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/hat-logo.png',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [perfume3Buffer, perfume4Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/hat-logo.png',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  // Create customer with mobile number (OTP-based auth, no password)
  const customer = await payload.create({
    collection: 'users',
    data: {
      firstName: 'Customer',
      lastName: 'User',
      contactNumber: '+1234567890', // Mobile number for customer authentication
      email: '1234567890@otp.auth', // Dummy email for Payload compatibility
    },
    depth: 0,
    draft: false,
  })

  // Create media sequentially to avoid write conflicts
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

  const imagePerfume1 = await payload.create({
    collection: 'media',
    data: imagePerfume1Data,
    file: perfume1Buffer,
  })

  const imagePerfume2 = await payload.create({
    collection: 'media',
    data: imagePerfume2Data,
    file: perfume2Buffer,
  })

  const imagePerfume3 = await payload.create({
    collection: 'media',
    data: imagePerfume3Data,
    file: perfume3Buffer,
  })

  const imagePerfume4 = await payload.create({
    collection: 'media',
    data: imagePerfume4Data,
    file: perfume4Buffer,
  })

  // Create categories in a small batch
  const [perfumesCategory, attarsCategory, edtCategory, giftSetsCategory] = await Promise.all(
    categories.map((category) =>
      payload.create({
        collection: 'categories',
        data: {
          title: category,
          slug: category.toLowerCase(),
        },
      }),
    ),
  )

  payload.logger.info(`— Seeding products...`)

  // Create 4 perfume products
  const productPerfume1 = await payload.create({
    collection: 'products',
    depth: 0,
    data: productPerfume1Data({
      galleryImage: imagePerfume1,
      metaImage: imagePerfume1,
      categories: [perfumesCategory],
    }),
  })

  const productPerfume2 = await payload.create({
    collection: 'products',
    depth: 0,
    data: productPerfume2Data({
      galleryImage: imagePerfume2,
      metaImage: imagePerfume2,
      categories: [attarsCategory],
    }),
  })

  const productPerfume3 = await payload.create({
    collection: 'products',
    depth: 0,
    data: productPerfume3Data({
      galleryImage: imagePerfume3,
      metaImage: imagePerfume3,
      categories: [edtCategory],
    }),
  })

  const productPerfume4 = await payload.create({
    collection: 'products',
    depth: 0,
    data: productPerfume4Data({
      galleryImage: imagePerfume4,
      metaImage: imagePerfume4,
      categories: [giftSetsCategory],
    }),
  })

  payload.logger.info(`— Seeding contact form...`)

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: contactFormData(),
  })

  payload.logger.info(`— Seeding pages...`)

  const [, _contactPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      data: homePageData({
        contentImage: imageHero,
        metaImage: imageHat,
      }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: contactPageData({
        contactForm: contactForm,
      }),
    }),
  ])

  payload.logger.info(`— Seeding additional users...`)

  // Create users in smaller batches to avoid write conflicts
  const additionalUsers = []
  
  // Batch 1: First 3 customers
  const batch1 = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Raj',
        lastName: 'Kumar',
        contactNumber: '+1234567891',
        email: '1234567891@otp.auth',
        username: generateUsername('+1234567891'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Priya',
        lastName: 'Sharma',
        contactNumber: '+1234567892',
        email: '1234567892@otp.auth',
        username: generateUsername('+1234567892'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Amit',
        lastName: 'Patel',
        contactNumber: '+1234567893',
        email: '1234567893@otp.auth',
        username: generateUsername('+1234567893'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
  ])
  additionalUsers.push(...batch1)

  // Batch 2: Next 3 customers
  const batch2 = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Sneha',
        lastName: 'Singh',
        contactNumber: '+1234567894',
        email: '1234567894@otp.auth',
        username: generateUsername('+1234567894'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Vikram',
        lastName: 'Gupta',
        contactNumber: '+1234567895',
        email: '1234567895@otp.auth',
        username: generateUsername('+1234567895'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Anjali',
        lastName: 'Mehta',
        contactNumber: '+1234567896',
        email: '1234567896@otp.auth',
        username: generateUsername('+1234567896'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
  ])
  additionalUsers.push(...batch2)

  // Batch 3: Last 3 customers
  const batch3 = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Rohan',
        lastName: 'Joshi',
        contactNumber: '+1234567897',
        email: '1234567897@otp.auth',
        username: generateUsername('+1234567897'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Meera',
        lastName: 'Desai',
        contactNumber: '+1234567898',
        email: '1234567898@otp.auth',
        username: generateUsername('+1234567898'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
    payload.create({
      collection: 'users',
      data: {
        firstName: 'Karan',
        lastName: 'Malhotra',
        contactNumber: '+1234567899',
        email: '1234567899@otp.auth',
        username: generateUsername('+1234567899'),
        password: generateRandomPassword(),
      },
      depth: 0,
      draft: false,
    }),
  ])
  additionalUsers.push(...batch3)

  const allUsers = [customer, ...additionalUsers]

  payload.logger.info(`— Seeding addresses...`)

  // const customerUSAddress = await payload.create({
  //   collection: 'addresses',
  //   depth: 0,
  //   data: {
  //     customer: customer.id,
  //     ...(baseAddressUSData as Address),
  //   },
  // })

  // const customerUKAddress = await payload.create({
  //   collection: 'addresses',
  //   depth: 0,
  //   data: {
  //     customer: customer.id,
  //     ...(baseAddressUKData as Address),
  //   },
  // })

  payload.logger.info(`— Seeding transactions...`)

  // const pendingTransaction = await payload.create({
  //   collection: 'transactions',
  //   data: {
  //     currency: 'USD',
  //     customer: customer.id,
  //     paymentMethod: 'stripe',
  //     stripe: {
  //       customerID: 'cus_123',
  //       paymentIntentID: 'pi_123',
  //     },
  //     status: 'pending',
  //     billingAddress: baseAddressUSData,
  //   },
  // })

  const _succeededTransaction = await payload.create({
    collection: 'transactions',
    data: {
      currency: 'USD',
      customer: customer.id,
      status: 'succeeded',
      billingAddress: baseAddressUSData,
    },
  })

  // let succeededTransactionID: number | string = succeededTransaction.id

  // if (payload.db.defaultIDType === 'text') {
  //   succeededTransactionID = `"${succeededTransactionID}"`
  // }

  payload.logger.info(`— Seeding carts...`)

  // This cart is open as it's created now
  // const openCart = await payload.create({
  //   collection: 'carts',
  //   data: {
  //     customer: customer.id,
  //     currency: 'USD',
  //     items: [
  //       {
  //         product: productTshirt.id,
  //         variant: mediumTshirtHoodieVariant.id,
  //         quantity: 1,
  //       },
  //     ],
  //   },
  // })

  const _oldTimestamp = new Date('2023-01-01T00:00:00Z').toISOString()

  // Cart is abandoned because it was created long in the past
  // const abandonedCart = await payload.create({
  //   collection: 'carts',
  //   data: {
  //     currency: 'USD',
  //     createdAt: oldTimestamp,
  //     items: [
  //       {
  //         product: productHat.id,
  //         quantity: 1,
  //       },
  //     ],
  //   },
  // })

  // Create carts for some users
  await Promise.all([
    payload.create({
      collection: 'carts',
      data: {
        customer: allUsers[1].id,
        currency: 'USD',
        items: [
          {
            product: productPerfume1.id,
            quantity: 2,
          },
        ],
      },
    }),
    payload.create({
      collection: 'carts',
      data: {
        customer: allUsers[2].id,
        currency: 'USD',
        items: [
          {
            product: productPerfume2.id,
            quantity: 1,
          },
          {
            product: productPerfume4.id,
            quantity: 1,
          },
        ],
      },
    }),
  ])

  payload.logger.info(`— Seeding reviews...`)

  // Add reviews for products
  await Promise.all([
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume1.id,
        customerName: 'Raj Kumar',
        customerEmail: 'raj.kumar@example.com',
        rating: 5,
        reviewText: 'Amazing fragrance! The oud and rose combination is perfect. Lasts all day. Highly recommend!',
        verified: true,
        approved: true,
      },
    }),
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume1.id,
        customerName: 'Priya Sharma',
        customerEmail: 'priya.sharma@example.com',
        rating: 5,
        reviewText: 'Luxurious and elegant. Worth every penny. The scent is intoxicating!',
        verified: true,
        approved: true,
      },
    }),
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume2.id,
        customerName: 'Sneha Singh',
        customerEmail: 'sneha.singh@example.com',
        rating: 4,
        reviewText: 'Beautiful attar. Very concentrated, a little goes a long way. Love the traditional feel.',
        verified: true,
        approved: true,
      },
    }),
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume3.id,
        customerName: 'Amit Patel',
        customerEmail: 'amit.patel@example.com',
        rating: 5,
        reviewText: 'Fresh and clean. Perfect for daily wear. Great value for money!',
        verified: true,
        approved: true,
      },
    }),
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume3.id,
        customerName: 'Vikram Gupta',
        customerEmail: 'vikram.gupta@example.com',
        rating: 4,
        reviewText: 'Light and refreshing. Good for office wear. Long lasting.',
        verified: true,
        approved: true,
      },
    }),
    payload.create({
      collection: 'reviews',
      data: {
        product: productPerfume4.id,
        customerName: 'Anjali Mehta',
        customerEmail: 'anjali.mehta@example.com',
        rating: 5,
        reviewText: 'Perfect gift set! The box is beautiful and the products are top quality. Received lots of compliments.',
        verified: true,
        approved: true,
      },
    }),
  ])

  payload.logger.info(`— Seeding orders...`)

  // Create some orders for users
  await Promise.all([
    payload.create({
      collection: 'orders',
      data: {
        amount: 109800, // ₹549 x 2
        currency: 'USD',
        customer: allUsers[1].id,
        items: [
          {
            product: productPerfume1.id,
            quantity: 2,
          },
        ],
        status: 'completed',
      },
    }),
    payload.create({
      collection: 'orders',
      data: {
        amount: 119800, // ₹399 + ₹799
        currency: 'USD',
        customer: allUsers[2].id,
        items: [
          {
            product: productPerfume2.id,
            quantity: 1,
          },
          {
            product: productPerfume4.id,
            quantity: 1,
          },
        ],
        status: 'processing',
      },
    }),
    payload.create({
      collection: 'orders',
      data: {
        amount: 12900, // ₹129
        currency: 'USD',
        customer: allUsers[3].id,
        items: [
          {
            product: productPerfume3.id,
            quantity: 1,
          },
        ],
        status: 'completed',
      },
    }),
  ])

  // const orderInCompleted = await payload.create({
  //   collection: 'orders',
  //   data: {
  //     amount: 7499,
  //     currency: 'USD',
  //     customer: customer.id,
  //     shippingAddress: baseAddressUSData,
  //     items: [
  //       {
  //         product: productTshirt.id,
  //         variant: smallTshirtHoodieVariant.id,
  //         quantity: 1,
  //       },
  //       {
  //         product: productTshirt.id,
  //         variant: mediumTshirtHoodieVariant.id,
  //         quantity: 1,
  //       },
  //     ],
  //     status: 'completed',
  //     transactions: [succeededTransaction.id],
  //   },
  // })

  // const orderInProcessing = await payload.create({
  //   collection: 'orders',
  //   data: {
  //     amount: 7499,
  //     currency: 'USD',
  //     customer: customer.id,
  //     shippingAddress: baseAddressUSData,
  //     items: [
  //       {
  //         product: productTshirt.id,
  //         variant: smallTshirtHoodieVariant.id,
  //         quantity: 1,
  //       },
  //       {
  //         product: productTshirt.id,
  //         variant: mediumTshirtHoodieVariant.id,
  //         quantity: 1,
  //       },
  //     ],
  //     status: 'processing',
  //     transactions: [succeededTransaction.id],
  //   },
  // })

  payload.logger.info(`— Seeding globals...`)

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Home',
              url: '/',
            },
          },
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
          {
            link: {
              type: 'custom',
              label: 'Source Code',
              newTab: true,
              url: 'https://github.com/payloadcms/payload/tree/main/templates/website',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Payload',
              newTab: true,
              url: 'https://payloadcms.com/',
            },
          },
        ],
      },
    }),
  ])

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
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
