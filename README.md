# Payload Ecommerce Template

This template is in **BETA**.

This is the official [Payload Ecommerce Template](https://github.com/payloadcms/payload/blob/main/templates/ecommerce). This repo includes a fully-working backend, enterprise-grade admin panel, and a beautifully designed, production-ready ecommerce website.

This template is right for you if you are working on building an ecommerce project or shop with Payload.

## 📚 Documentation

All project documentation is located in the [`docs/`](./docs/) folder:

- **[Frontend API Integration Guide](./docs/FRONTEND_API_GUIDE.md)** - Complete guide for implementing APIs in the frontend using our centralized React Query system
- **[Project Rules](./docs/PROJECT_RULES.md)** - Code quality standards, best practices, and project conventions
- **[Commit Guidelines](./docs/COMMIT_GUIDELINES.md)** - Git commit message conventions and workflow

**New developers should start with the [Frontend API Integration Guide](./docs/FRONTEND_API_GUIDE.md).**

Core features:

- [Pre-configured Payload Config](#how-it-works)
- [Authentication](#users-authentication)
- **[Progressive Authentication Flow](#progressive-authentication-flow)** 🆕
- [Access Control](#access-control)
- [Layout Builder](#layout-builder)
- [Draft Preview](#draft-preview)
- [Live Preview](#live-preview)
- [On-demand Revalidation](#on-demand-revalidation)
- [SEO](#seo)
- [Search & Filters](#search)
- [Jobs and Scheduled Publishing](#jobs-and-scheduled-publish)
- [Website](#website)
- [Products & Variants](#products-and-variants)
- [User accounts](#user-accounts)
- [Carts](#carts)
- [Guest checkout](#guests)
- [Orders & Transactions](#orders-and-transactions)
- [Stripe Payments](#stripe)
- [Currencies](#currencies)
- [Centralized Constants System](#centralized-constants-system)
- [React Query Integration](#react-query-integration)
- **[Rate Limiting & Security](#rate-limiting-and-security)** 🆕
- [Cloudflare R2 Storage](#cloudflare-r2-storage)

## Quick Start

To spin up this example locally, follow these steps:

### Clone

If you have not done so already, you need to have standalone copy of this repo on your machine. If you've already cloned this repo, skip to [Development](#development).

#### Method 1

Use the `create-payload-app` CLI to clone this template directly to your machine:

```bash
pnpx create-payload-app my-project -t ecommerce
```

#### Method 2

Use the `git` CLI to clone this template directly to your machine:

```bash
git clone -n --depth=1 --filter=tree:0 https://github.com/payloadcms/payload my-project && cd my-project && git sparse-checkout set --no-cone templates/ecommerce && git checkout && rm -rf .git && git init && git add . && git mv -f templates/ecommerce/{.,}* . && git add . && git commit -m "Initial commit"
```

### Development

1. First [clone the repo](#clone) if you have not done so already
1. `cd my-project && cp .env.example .env` to copy the example environment variables
1. `pnpm install && pnpm dev` to install dependencies and start the dev server
1. open `http://localhost:3000` to open the app in your browser

That's it! Changes made in `./src` will be reflected in your app. Follow the on-screen instructions to login and create your first admin user. Then check out [Production](#production) once you're ready to build and serve your app, and [Deployment](#deployment) when you're ready to go live.

## How it works

The Payload config is tailored specifically to the needs of most websites. It is pre-configured in the following ways:

### Collections

See the [Collections](https://payloadcms.com/docs/configuration/collections) docs for details on how to extend this functionality.

- #### Users (Authentication)

  Users are auth-enabled collections that have access to the admin panel and unpublished content. See [Access Control](#access-control) for more details.

  **Progressive Authentication**: The application implements a progressive authentication pattern where users can browse freely but are prompted to authenticate when performing write operations (wishlist, reviews, etc.). See [Progressive Authentication Flow](#progressive-authentication-flow) for details.

  For additional help, see the official [Auth Example](https://github.com/payloadcms/payload/tree/main/examples/auth) or the [Authentication](https://payloadcms.com/docs/authentication/overview#authentication-overview) docs.

- #### Pages

  All pages are layout builder enabled so you can generate unique layouts for each page using layout-building blocks, see [Layout Builder](#layout-builder) for more details. Pages are also draft-enabled so you can preview them before publishing them to your website, see [Draft Preview](#draft-preview) for more details.

- #### Media

  This is the uploads enabled collection used by pages, posts, and projects to contain media like images, videos, downloads, and other assets. It features pre-configured sizes, focal point and manual resizing to help you manage your pictures.

- #### Categories

  A taxonomy used to group products together.

- ### Carts

  Used to track user and guest carts within Payload. Added by the [ecommerce plugin](https://payloadcms.com/docs/ecommerce/plugin#carts).

- ### Addresses

  Saves user's addresses for easier checkout. Added by the [ecommerce plugin](https://payloadcms.com/docs/ecommerce/plugin#addresses).

- ### Orders

  Tracks orders once a transaction successfully completes. Added by the [ecommerce plugin](https://payloadcms.com/docs/ecommerce/plugin#orders).

- ### Transactions

  Tracks transactions from initiation to completion, once completed they will have a related Order item. Added by the [ecommerce plugin](https://payloadcms.com/docs/ecommerce/plugin#transactions).

- ### Products and Variants

  Primary collections for product details such as pricing per currency and optionally supports variants per product. Added by the [ecommerce plugin](https://payloadcms.com/docs/ecommerce/plugin#products).

### Globals

See the [Globals](https://payloadcms.com/docs/configuration/globals) docs for details on how to extend this functionality.

- `Header`

  The data required by the header on your front-end like nav links.

- `Footer`

  Same as above but for the footer of your site.

## Access control

Basic access control is setup to limit access to various content based based on publishing status.

- `users`: Users with the `admin` role can access the admin panel and create or edit content, users with the `customer` role can only access the frontend and the relevant collection items to themselves.
- `pages`: Everyone can access published pages, but only admin users can create, update, or delete them.
- `products` `variants`: Everyone can access published products, but only admin users can create, update, or delete them.
- `carts`: Customers can access their own saved cart, guest users can access any unclaimed cart by ID.
- `addresses`: Customers can access their own addresses for record keeping.
- `transactions`: Only admins can access these as they're meant for internal tracking.
- `orders`: Only admins and users who own the orders can access these.

For more details on how to extend this functionality, see the [Payload Access Control](https://payloadcms.com/docs/access-control/overview#access-control) docs.

## User accounts

## Guests

## Layout Builder

Create unique page layouts for any type of content using a powerful layout builder. This template comes pre-configured with the following layout building blocks:

- Hero
- Content
- Media
- Call To Action
- Archive

Each block is fully designed and built into the front-end website that comes with this template. See [Website](#website) for more details.

## Lexical editor

A deep editorial experience that allows complete freedom to focus just on writing content without breaking out of the flow with support for Payload blocks, media, links and other features provided out of the box. See [Lexical](https://payloadcms.com/docs/rich-text/overview) docs.

## Draft Preview

All products and pages are draft-enabled so you can preview them before publishing them to your website. To do this, these collections use [Versions](https://payloadcms.com/docs/configuration/collections#versions) with `drafts` set to `true`. This means that when you create a new product or page, it will be saved as a draft and will not be visible on your website until you publish it. This also means that you can preview your draft before publishing it to your website. To do this, we automatically format a custom URL which redirects to your front-end to securely fetch the draft version of your content.

Since the front-end of this template is statically generated, this also means that pages, products, and projects will need to be regenerated as changes are made to published documents. To do this, we use an `afterChange` hook to regenerate the front-end when a document has changed and its `_status` is `published`.

For more details on how to extend this functionality, see the official [Draft Preview Example](https://github.com/payloadcms/payload/tree/examples/draft-preview).

## Live preview

In addition to draft previews you can also enable live preview to view your end resulting page as you're editing content with full support for SSR rendering. See [Live preview docs](https://payloadcms.com/docs/live-preview/overview) for more details.

## On-demand Revalidation

We've added hooks to collections and globals so that all of your pages, products, footer, or header changes will automatically be updated in the frontend via on-demand revalidation supported by Nextjs.

> Note: if an image has been changed, for example it's been cropped, you will need to republish the page it's used on in order to be able to revalidate the Nextjs image cache.

## SEO

This template comes pre-configured with the official [Payload SEO Plugin](https://payloadcms.com/docs/plugins/seo) for complete SEO control from the admin panel. All SEO data is fully integrated into the front-end website that comes with this template. See [Website](#website) for more details.

## Search

This template comes with SSR search features can easily be implemented into Next.js with Payload. See [Website](#website) for more details.

## Orders and Transactions

Transactions are intended for keeping a record of any payment made, as such it will contain information regarding an order or billing address used or the payment method used and amount. Only admins can access transactions.

An order is created only once a transaction is successfully completed. This is a record that the user who completed the transaction has access so they can keep track of their history. Guests can also access their own orders by providing an order ID and the email associated with that order.

## Currencies

By default the template ships with support only for USD however you can change the supported currencies via the [plugin configuration](https://payloadcms.com/docs/ecommerce/plugin#currencies). You will need to ensure that the supported currencies in Payload are also configured in your Payment platforms.

## Stripe

By default we ship with the Stripe adapter configured, so you'll need to setup the `secretKey`, `publishableKey` and `webhookSecret` from your Stripe dashboard. Follow [Stripe's guide](https://docs.stripe.com/get-started/api-request?locale=en-GB) on how to set this up.

## Jobs and Scheduled Publish

We have configured [Scheduled Publish](https://payloadcms.com/docs/versions/drafts#scheduled-publish) which uses the [jobs queue](https://payloadcms.com/docs/jobs-queue/jobs) in order to publish or unpublish your content on a scheduled time. The tasks are run on a cron schedule and can also be run as a separate instance if needed.

> Note: When deployed on Vercel, depending on the plan tier, you may be limited to daily cron only.

## Website

This template includes a beautifully designed, production-ready front-end built with the [Next.js App Router](https://nextjs.org), served right alongside your Payload app in a instance. This makes it so that you can deploy both your backend and website where you need it.

Core features:

- [Next.js App Router](https://nextjs.org)
- [TypeScript](https://www.typescriptlang.org)
- [React Hook Form](https://react-hook-form.com)
- [Payload Admin Bar](https://github.com/payloadcms/payload/tree/main/packages/admin-bar)
- [TailwindCSS styling](https://tailwindcss.com/)
- [shadcn/ui components](https://ui.shadcn.com/)
- User Accounts and Authentication
- Fully featured blog
- Publication workflow
- Dark mode
- Pre-made layout building blocks
- SEO
- Search
- Live preview
- Stripe payments
- **React Query Integration** - Efficient data fetching and caching
- **Centralized Constants** - Single source of truth for all values
- **Type-Safe API Layer** - Full TypeScript support
- **Performance Optimizations** - Intelligent caching and background updates

### Cache

Although Next.js includes a robust set of caching strategies out of the box, Payload Cloud proxies and caches all files through Cloudflare using the [Official Cloud Plugin](https://www.npmjs.com/package/@payloadcms/payload-cloud). This means that Next.js caching is not needed and is disabled by default. If you are hosting your app outside of Payload Cloud, you can easily reenable the Next.js caching mechanisms by removing the `no-store` directive from all fetch requests in `./src/app/_api` and then removing all instances of `export const dynamic = 'force-dynamic'` from pages files, such as `./src/app/(pages)/[slug]/page.tsx`. For more details, see the official [Next.js Caching Docs](https://nextjs.org/docs/app/building-your-application/caching).

## Development

To spin up this example locally, follow the [Quick Start](#quick-start). Then [Seed](#seed) the database with a few pages, posts, and projects.

### Working with Postgres

Postgres and other SQL-based databases follow a strict schema for managing your data. In comparison to our MongoDB adapter, this means that there's a few extra steps to working with Postgres.

Note that often times when making big schema changes you can run the risk of losing data if you're not manually migrating it.

#### Local development

Ideally we recommend running a local copy of your database so that schema updates are as fast as possible. By default the Postgres adapter has `push: true` for development environments. This will let you add, modify and remove fields and collections without needing to run any data migrations.

If your database is pointed to production you will want to set `push: false` otherwise you will risk losing data or having your migrations out of sync.

#### Migrations

[Migrations](https://payloadcms.com/docs/database/migrations) are essentially SQL code versions that keeps track of your schema. When deploy with Postgres you will need to make sure you create and then run your migrations.

Locally create a migration

```bash
pnpm payload migrate:create
```

This creates the migration files you will need to push alongside with your new configuration.

On the server after building and before running `pnpm start` you will want to run your migrations

```bash
pnpm payload migrate
```

This command will check for any migrations that have not yet been run and try to run them and it will keep a record of migrations that have been run in the database.

### Docker

Alternatively, you can use [Docker](https://www.docker.com) to spin up this template locally. To do so, follow these steps:

1. Follow [steps 1 and 2 from above](#development), the docker-compose file will automatically use the `.env` file in your project root
1. Next run `docker-compose up`
1. Follow [steps 4 and 5 from above](#development) to login and create your first admin user

That's it! The Docker instance will help you get up and running quickly while also standardizing the development environment across your teams.

### Seed

To seed the database with a few pages, products, and orders you can click the 'seed database' link from the admin panel.

The seed script will also create a demo user for demonstration purposes only:

- Demo Customer
  - Email: `customer@example.com`
  - Password: `password`

> NOTICE: seeding the database is destructive because it drops your current database to populate a fresh one from the seed template. Only run this command if you are starting a new project or can afford to lose your current data.

## Production

To run Payload in production, you need to build and start the Admin panel. To do so, follow these steps:

1. Invoke the `next build` script by running `pnpm build` or `npm run build` in your project root. This creates a `.next` directory with a production-ready admin bundle.
1. Finally run `pnpm start` or `npm run start` to run Node in production and serve Payload from the `.build` directory.
1. When you're ready to go live, see Deployment below for more details.

### Deploying to Vercel

This template can also be deployed to Vercel for free. You can get started by choosing the Vercel DB adapter during the setup of the template or by manually installing and configuring it:

```bash
pnpm add @payloadcms/db-vercel-postgres
```

```ts
// payload.config.ts
import { vercelPostgresAdapter } from '@payloadcms/db-vercel-postgres'

export default buildConfig({
  // ...
  db: vercelPostgresAdapter({
    pool: {
      connectionString: process.env.POSTGRES_URL || '',
    },
  }),
  // ...
```

We also support Vercel's blob storage:

```bash
pnpm add @payloadcms/storage-vercel-blob
```

```ts
// payload.config.ts
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

export default buildConfig({
  // ...
  plugins: [
    vercelBlobStorage({
      collections: {
        [Media.slug]: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
  // ...
```

### Self-hosting

Before deploying your app, you need to:

1. Ensure your app builds and serves in production. See [Production](#production) for more details.
2. You can then deploy Payload as you would any other Node.js or Next.js application either directly on a VPS, DigitalOcean's Apps Platform, via Coolify or more. More guides coming soon.

You can also deploy your app manually, check out the [deployment documentation](https://payloadcms.com/docs/production/deployment) for full details.

## Centralized Constants System

This template includes a comprehensive centralized constants system that provides a single source of truth for all application values. This system eliminates magic numbers, hardcoded strings, and ensures consistency across the entire codebase.

### Key Features

- **Single Source of Truth** - All constants defined in one place
- **Type Safety** - Full TypeScript support with autocomplete
- **Zero Breaking Changes** - Existing code continues to work
- **Easy Maintenance** - Change once, update everywhere
- **Self-Documenting** - Clear, descriptive names

### Available Constants

#### Collection Slugs
```typescript
import { COLLECTIONS } from '@/lib/constants'

// Use in API calls
const products = await payload.find({
  collection: COLLECTIONS.PRODUCTS,
  // ...
})
```

#### API Endpoints
```typescript
import { API_ENDPOINTS } from '@/lib/constants'

// Dynamic endpoint generation
const productEndpoint = API_ENDPOINTS.PRODUCTS.BY_ID('123')
// Result: '/api/products/123'
```

#### Error Messages
```typescript
import { ERROR_MESSAGES } from '@/lib/constants'

// Consistent error handling
throw new Error(ERROR_MESSAGES.PRODUCT_NOT_FOUND)
```

#### Query Keys
```typescript
import { QUERY_KEYS } from '@/lib/constants'

// React Query keys
queryKey: QUERY_KEYS.PRODUCTS_BY_CATEGORY(categoryId)
```

#### Cache Durations
```typescript
import { CACHE_DURATION } from '@/lib/constants'

// Centralized caching
staleTime: CACHE_DURATION.MEDIUM // 5 minutes
```

### Usage Examples

```typescript
// Before (hardcoded)
collection: 'products'
queryKey: ['products', 'category', categoryId]
staleTime: 5 * 60 * 1000
error: 'Product not found'

// After (centralized)
collection: COLLECTIONS.PRODUCTS
queryKey: QUERY_KEYS.PRODUCTS_BY_CATEGORY(categoryId)
staleTime: CACHE_DURATION.MEDIUM
error: ERROR_MESSAGES.PRODUCT_NOT_FOUND
```

### Benefits

✅ **Maintainability** - Change values in one place  
✅ **Consistency** - Same values used throughout the app  
✅ **Type Safety** - TypeScript autocomplete and validation  
✅ **Refactoring Safe** - IDE can find all usages  
✅ **Documentation** - Self-documenting code  
✅ **Performance** - No runtime overhead  

For detailed usage examples, see `src/lib/constants.ts` for available constants.

## React Query Integration

This template includes a robust React Query implementation with Payload CMS integration, providing efficient data fetching, caching, and state management.

### Key Features

- **Centralized Configuration** - Consistent settings across the app
- **Automatic Caching** - Intelligent data caching and invalidation
- **Background Refetching** - Data stays fresh automatically
- **Error Handling** - Centralized error management
- **Loading States** - Built-in loading and error states
- **Type Safety** - Full TypeScript support with Payload types

### Architecture

#### Payload Client (`src/lib/payload-client.ts`)
- Singleton pattern for consistent client instances
- Thread-safe initialization
- Graceful error handling
- Connection state management

#### Query Client (`src/providers/QueryClient/index.tsx`)
- Centralized React Query configuration
- Retry strategies with exponential backoff
- Performance optimizations
- Development tools integration

#### Custom Hooks (`src/hooks/`)
- `useCategory` - Fetch category data by slug
- `useCategoryProducts` - Fetch products with filters and pagination
- Type-safe with full Payload type support

### Usage Examples

#### Basic Data Fetching
```typescript
import { useCategory } from '@/hooks/useCategory'

function CategoryPage({ slug }: { slug: string }) {
  const { category, isLoading, isError, error } = useCategory({ slug })
  
  if (isLoading) return <LoadingSpinner />
  if (isError) return <ErrorMessage error={error} />
  
  return <div>{category?.title}</div>
}
```

#### Products with Filters
```typescript
import { useCategoryProducts } from '@/hooks/useCategoryProducts'

function ProductGrid({ categoryId, filters }: Props) {
  const {
    products,
    totalDocs,
    isLoading,
    isError
  } = useCategoryProducts({
    categoryId,
    page: 1,
    sort: 'title',
    productType: 'perfume',
    gender: 'unisex'
  })
  
  // Component logic...
}
```

### Configuration

#### Cache Settings
```typescript
// src/lib/constants.ts
export const CACHE_DURATION = {
  SHORT: 2 * 60 * 1000,      // 2 minutes
  MEDIUM: 5 * 60 * 1000,     // 5 minutes
  LONG: 15 * 60 * 1000,      // 15 minutes
  VERY_LONG: 60 * 60 * 1000, // 1 hour
} as const
```

#### Retry Configuration
```typescript
export const RETRY_CONFIG = {
  DEFAULT_RETRIES: 3,
  RETRY_DELAY: 1000,
  MAX_RETRY_DELAY: 30000,
  NETWORK_ERROR_RETRIES: 5,
  SERVER_ERROR_RETRIES: 2,
} as const
```

### Performance Optimizations

- **Intelligent Caching** - Data cached for optimal performance
- **Background Updates** - Fresh data without user interaction
- **Request Deduplication** - Multiple components requesting same data
- **Optimistic Updates** - Immediate UI updates with rollback
- **Pagination Support** - Efficient large dataset handling

### Error Handling

- **Centralized Error Management** - Consistent error handling
- **User-Friendly Messages** - Clear error messages for users
- **Retry Strategies** - Smart retry logic based on error types
- **Error Boundaries** - Graceful error recovery

### Development Tools

- **React Query DevTools** - Visual query inspection
- **TypeScript Support** - Full type safety
- **Hot Reloading** - Fast development iteration
- **Debug Logging** - Comprehensive debugging information

### Migration from Server Components

The template provides a smooth migration path from server-side data fetching to client-side React Query:

1. **Gradual Migration** - Update components incrementally
2. **Backward Compatibility** - Existing code continues to work
3. **Performance Benefits** - Immediate performance improvements
4. **Type Safety** - Enhanced TypeScript support

### Best Practices

1. **Use Custom Hooks** - Encapsulate data fetching logic
2. **Centralized Configuration** - Use constants for all settings
3. **Error Boundaries** - Implement proper error handling
4. **Loading States** - Provide user feedback during data fetching
5. **Cache Invalidation** - Update data when mutations occur

## Cloudflare R2 Storage

This template is configured to use Cloudflare R2 for file storage, providing cost-effective and scalable media management for your ecommerce platform.

### Key Features

- **Cost-Effective Storage** - R2 offers competitive pricing with no egress fees
- **Global CDN** - Fast access worldwide through Cloudflare's network
- **S3-Compatible API** - Seamless integration with existing tools and workflows
- **Scalable** - Handle any amount of media files without performance issues
- **Secure** - Built-in security features and access controls

### Configuration

The template uses the S3 storage adapter configured for Cloudflare R2:

```typescript
// payload.config.ts
s3Storage({
  collections: {
    media: true,
  },
  bucket: process.env.R2_BUCKET_NAME || 'products',
  config: {
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
    },
    endpoint: process.env.R2_ENDPOINT || 'https://your-account-id.r2.cloudflarestorage.com',
    region: 'auto',
    forcePathStyle: true,
  },
})
```

### Environment Variables

Add these to your `.env` file:

```bash
# Cloudflare R2 Storage Configuration
R2_BUCKET_NAME=your-r2-bucket-name
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your_r2-secret-access-key

# Optional: Custom R2 endpoint
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
```

### Setup Instructions

1. **Create R2 Bucket**:
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Navigate to R2 Object Storage
   - Create a new bucket

2. **Generate API Credentials**:
   - Go to "Manage R2 API Tokens"
   - Create a new API token with R2 permissions
   - Copy the Access Key ID and Secret Access Key

3. **Configure Environment**:
   - Add the credentials to your `.env` file
   - Set the bucket name and endpoint

### Benefits

- **No Egress Fees** - Unlike AWS S3, R2 doesn't charge for data transfer out
- **Global Performance** - Files served from Cloudflare's global network
- **Cost Predictable** - Simple, transparent pricing structure
- **Developer Friendly** - S3-compatible API for easy integration
- **Scalable** - Automatically scales with your content needs

### Media Collection

The Media collection is automatically configured to use R2 storage:

- **Automatic Upload** - Files uploaded through the admin panel are stored in R2
- **URL Generation** - Automatic URL generation for frontend consumption
- **Image Optimization** - Built-in image processing and optimization
- **Access Control** - Secure file access with proper permissions

### Migration from Local Storage

If migrating from local storage:

1. The `staticDir` configuration has been removed from the Media collection
2. All new uploads will automatically use R2 storage
3. Existing local files can be migrated using Payload's migration tools
4. Update any hardcoded file paths in your frontend code

### Troubleshooting

**Common Issues:**

- **Region Error**: Ensure `region: 'auto'` is set in the configuration
- **Access Denied**: Verify your R2 credentials are correct
- **Endpoint Issues**: Check that your R2 endpoint URL is properly formatted
- **Bucket Not Found**: Ensure the bucket name matches exactly (case-sensitive)

**Debug Steps:**

1. Verify environment variables are loaded correctly
2. Test R2 credentials using AWS CLI or S3-compatible tools
3. Check Cloudflare R2 dashboard for upload logs
4. Review Payload logs for specific error messages

## Progressive Authentication Flow

The application implements a **progressive authentication pattern** designed specifically for e-commerce, where users can browse freely but are prompted to authenticate only when performing write operations.

### Key Features

- 🔓 **Guest Browsing** - Users can browse products, view reviews, and explore without login
- 🛒 **Guest Cart** - Shopping cart works for both guests and authenticated users
- 🔐 **Smart Auth Guards** - Modal-based authentication prompts for protected actions
- 🔄 **Seamless Transition** - Smooth upgrade from guest to authenticated user
- ✅ **Cart Persistence** - Guest carts automatically merge on login
- 🎯 **Context Awareness** - Auth modal remembers what user was trying to do

### Protected Actions

The following actions require authentication and will show a login modal:

- ❤️ **Wishlist** - Save products for later
- ⭐ **Reviews** - Write product reviews
- 📦 **Order History** - View past orders
- 👤 **Account Management** - Manage profile and addresses

### Implementation

#### Using the Auth Modal

The global auth modal is automatically available via the `useAuth` hook:

```typescript
import { useAuth } from '@/providers/Auth'

const { openAuthModal } = useAuth()

// Open login modal
openAuthModal({
  mode: 'login',
  message: 'Please login to continue',
  onSuccess: () => {
    // Execute action after login
  },
})
```

#### Protected Action Hook

Use the `useProtectedAction` hook for easy authentication guards:

```typescript
import { useProtectedAction } from '@/hooks/useProtectedAction'

function WishlistButton({ productId }: Props) {
  const { executeProtectedAction } = useProtectedAction()

  const handleClick = () => {
    executeProtectedAction({
      requireAuth: true,
      loginPromptMessage: 'Login to save items to your wishlist',
      onSuccessMessage: 'Added to wishlist',
      action: async () => {
        // Your action here
        await addToWishlist(productId)
      },
    })
  }

  return <button onClick={handleClick}>Add to Wishlist</button>
}
```

#### Available Components

- **`<AuthModal />`** - Modal with login, signup, and forgot password tabs
- **`<WishlistButton />`** - Product wishlist button with auth guard
- **`<ReviewSection />`** - Review form with auth guard
- **`useProtectedAction`** - Hook for protecting any action with auth

### User Flows

#### Guest to Authenticated Flow

```
1. Guest browses products
2. Clicks "Add to Wishlist"
3. Auth modal appears with login/signup tabs
4. User logs in or signs up
5. Wishlist action completes automatically
6. Modal closes, user continues shopping
```

#### Guest Checkout Flow

```
1. Guest adds items to cart
2. Proceeds to checkout
3. Options:
   a) Continue as guest (email + address)
   b) Login (use saved addresses)
   c) Create account (save for future)
4. Complete payment
5. Optional: Create account after purchase
```

### Documentation

For complete implementation details, see the [Frontend API Integration Guide](./docs/FRONTEND_API_GUIDE.md).

## Rate Limiting and Security

The application implements comprehensive security measures to protect against common attacks and ensure safe user authentication.

### Rate Limiting

Built-in rate limiting protects authentication endpoints from brute force attacks:

**Auth Endpoints** (Login, Signup)
- **Limit**: 5 attempts per 15 minutes
- **Scope**: Per IP address
- **Response**: `429 Too Many Requests` with reset time

**Password Reset**
- **Limit**: 3 attempts per hour
- **Scope**: Per IP address
- **Response**: `429 Too Many Requests` with reset time

**API Endpoints**
- **Limit**: 100 requests per minute
- **Scope**: Per IP address
- **Response**: `429 Too Many Requests` with reset time

### Implementation

Rate limiting is implemented via Edge Middleware:

```typescript
// middleware.ts
import { rateLimiters, getClientIdentifier } from '@/lib/rate-limit'

export async function middleware(request: NextRequest) {
  const identifier = getClientIdentifier(request)
  const { success, remaining, resetTime } = await rateLimiters.auth.check(identifier)

  if (!success) {
    return new NextResponse('Too Many Requests', { status: 429 })
  }

  return NextResponse.next()
}
```

### Custom Rate Limiters

Create custom rate limiters for specific use cases:

```typescript
import { createRateLimiter } from '@/lib/rate-limit'

const customLimiter = createRateLimiter({
  interval: 60 * 1000, // 1 minute
  maxAttempts: 10,
})

const { success, remaining } = await customLimiter.check(userId)
```

### Security Features

✅ **Password Requirements**
- Minimum 8 characters
- Validated on both client and server

✅ **Session Management**
- 14-day JWT token expiration
- Secure httpOnly cookies
- SameSite=Strict to prevent CSRF

✅ **Input Validation**
- Server-side validation on all endpoints
- Email format validation
- SQL injection prevention (via PayloadCMS)

✅ **Account Protection**
- Account lockout after failed attempts
- Password reset via email only
- No password hint exposure

✅ **HTTPS Enforcement**
- Forced HTTPS in production
- Secure cookie transmission
- HSTS headers

### Rate Limit Headers

API responses include rate limit information:

```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 2024-01-01T12:00:00Z
```

### Monitoring

Track security events in your application:

- Failed login attempts
- Rate limit violations
- Account lockouts
- Password reset requests

### Production Considerations

For production deployments:

1. **Use Redis** - Replace in-memory rate limiting with Redis for distributed systems
2. **CDN Integration** - Configure Cloudflare rate limiting for additional protection
3. **Monitoring** - Set up alerts for suspicious activity patterns
4. **Backups** - Regular database backups
5. **Security Audits** - Regular security reviews and penetration testing


