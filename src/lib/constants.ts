/**
 * Centralized Constants for Backend and Frontend
 * Single source of truth for all application constants
 */

// ============================================================================
// COLLECTION SLUGS
// ============================================================================
export const COLLECTIONS = {
  USERS: 'users',
  PAGES: 'pages',
  CATEGORIES: 'categories',
  MEDIA: 'media',
  REVIEWS: 'reviews',
  GLOBAL_SETTINGS: 'global-settings',
  PRODUCT_COLLECTIONS: 'productCollections',
  WISHLISTS: 'wishlists',
  RECENTLY_VIEWED: 'recentlyViewed',
  STORE_CREDITS: 'storeCredits',
  FORMS: 'forms',
  FORM_SUBMISSIONS: 'form-submissions',
  ADDRESSES: 'addresses',
  VARIANTS: 'variants',
  VARIANT_TYPES: 'variantTypes',
  VARIANT_OPTIONS: 'variantOptions',
  PRODUCTS: 'products',
  CARTS: 'carts',
  ORDERS: 'orders',
  TRANSACTIONS: 'transactions',
} as const

// ============================================================================
// API ENDPOINTS
// ============================================================================
export const API_ENDPOINTS = {
  // Auth endpoints (OTP-based)
  AUTH: {
    LOGOUT: '/api/users/logout',
    ME: '/api/users/me',
    SEND_OTP: '/api/users/send-otp',
    VERIFY_OTP: '/api/users/verify-otp',
    RESEND_OTP: '/api/users/resend-otp',
  },
  
  // Product endpoints
  PRODUCTS: {
    LIST: '/api/products',
    BY_ID: (id: string) => `/api/products/${id}`,
    BY_SLUG: (slug: string) => `/api/products/slug/${slug}`,
    BY_CATEGORY: (categoryId: string) => `/api/products/category/${categoryId}`,
    FEATURED: '/api/products/featured',
    SEARCH: '/api/products/search',
    UPDATE_STATS: '/api/products/update-stats',
    RECENTLY_VIEWED: '/api/recently-viewed',
  },
  
  // Category endpoints
  CATEGORIES: {
    LIST: '/api/categories',
    BY_SLUG: (slug: string) => `/api/categories/slug/${slug}`,
    TREE: '/api/categories/tree',
  },
  
  // User endpoints
  USERS: {
    PROFILE: '/api/users/profile',
    ADDRESSES: '/api/addresses',
    ORDERS: '/api/orders',
    WISHLIST: '/api/wishlist',
    STORE_CREDITS: '/api/store-credits',
  },
  
  // Cart endpoints
  CARTS: {
    CURRENT: '/api/carts/current',
    ADD_ITEM: '/api/carts/add-item',
    REMOVE_ITEM: '/api/carts/remove-item',
    UPDATE_ITEM: '/api/carts/update-item',
    CLEAR: '/api/carts/clear',
  },
  
  // Order endpoints
  ORDERS: {
    CREATE: '/api/orders',
    BY_ID: (id: string) => `/api/orders/${id}`,
    BY_USER: '/api/orders/user',
    TRACK: (id: string) => `/api/orders/${id}/track`,
  },
  
  // Media endpoints
  MEDIA: {
    UPLOAD: '/api/media/upload',
    BY_ID: (id: string) => `/api/media/${id}`,
    BY_SLUG: (slug: string) => `/api/media/slug/${slug}`,
  },
  
  // Review endpoints
  REVIEWS: {
    LIST: '/api/reviews',
    CREATE: '/api/reviews',
    BY_PRODUCT: (productId: string) => `/api/reviews/product/${productId}`,
    BY_USER: '/api/reviews/user',
  },
  
  // Global settings
  GLOBAL_SETTINGS: {
    HEADER: '/api/global-settings/header',
    FOOTER: '/api/global-settings/footer',
    SITE: '/api/global-settings/site',
  },
} as const

// ============================================================================
// ROUTE SLUGS
// ============================================================================
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT: (slug: string) => `/products/${slug}`,
  CATEGORY: (slug: string) => `/products/${slug}`,
  CART: '/cart',
  CHECKOUT: '/checkout',
  ACCOUNT: '/account',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  WISHLIST: '/account/wishlist',
  ORDERS: '/account/orders',
  ADDRESSES: '/account/addresses',
  PROFILE: '/account/profile',
  ADMIN: '/admin',
} as const

// ============================================================================
// ERROR MESSAGES
// ============================================================================
export const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: 'Please check your internet connection and try again.',
  CONNECTION_TIMEOUT: 'Connection timed out. Please try again.',
  SERVER_UNAVAILABLE: 'Server is temporarily unavailable. Please try again later.',
  
  // Authentication errors
  INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
  ACCOUNT_LOCKED: 'Your account has been locked. Please contact support.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied. You do not have permission to view this resource.',
  
  // Validation errors
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters long.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  INVALID_FORMAT: 'Please enter a valid format.',
  
  // Product errors
  PRODUCT_NOT_FOUND: 'Product not found.',
  PRODUCT_OUT_OF_STOCK: 'This product is currently out of stock.',
  PRODUCT_UNAVAILABLE: 'This product is no longer available.',
  INVALID_PRODUCT_ID: 'Invalid product ID.',
  
  // Cart errors
  CART_EMPTY: 'Your cart is empty.',
  CART_ITEM_NOT_FOUND: 'Item not found in cart.',
  CART_UPDATE_FAILED: 'Failed to update cart item.',
  CART_CLEAR_FAILED: 'Failed to clear cart.',
  
  // Order errors
  ORDER_NOT_FOUND: 'Order not found.',
  ORDER_CREATION_FAILED: 'Failed to create order. Please try again.',
  ORDER_UPDATE_FAILED: 'Failed to update order.',
  PAYMENT_FAILED: 'Payment failed. Please try again.',
  INVALID_ORDER_ID: 'Invalid order ID.',
  
  // User errors
  USER_NOT_FOUND: 'User not found.',
  PROFILE_UPDATE_FAILED: 'Failed to update profile.',
  ADDRESS_ADD_FAILED: 'Failed to add address.',
  ADDRESS_UPDATE_FAILED: 'Failed to update address.',
  ADDRESS_DELETE_FAILED: 'Failed to delete address.',
  
  // General errors
  SOMETHING_WENT_WRONG: 'Something went wrong. Please try again.',
  UNEXPECTED_ERROR: 'An unexpected error occurred.',
  TRY_AGAIN_LATER: 'Please try again later.',
  CONTACT_SUPPORT: 'If the problem persists, please contact support.',
  
  // API errors
  API_ERROR: 'API request failed. Please try again.',
  INVALID_REQUEST: 'Invalid request. Please check your input.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please wait before trying again.',
  MAINTENANCE_MODE: 'System is under maintenance. Please try again later.',
} as const

// ============================================================================
// SUCCESS MESSAGES
// ============================================================================
export const SUCCESS_MESSAGES = {
  // Authentication
  LOGIN_SUCCESS: 'Successfully logged in.',
  LOGOUT_SUCCESS: 'Successfully logged out.',
  REGISTRATION_SUCCESS: 'Account created successfully.',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully.',
  PASSWORD_CHANGE_SUCCESS: 'Password changed successfully.',
  
  // Cart
  ITEM_ADDED: 'Item added to cart.',
  ITEM_REMOVED: 'Item removed from cart.',
  CART_CLEARED: 'Cart cleared successfully.',
  CART_UPDATED: 'Cart updated successfully.',
  
  // Orders
  ORDER_CREATED: 'Order created successfully.',
  ORDER_UPDATED: 'Order updated successfully.',
  ORDER_CANCELLED: 'Order cancelled successfully.',
  
  // User
  PROFILE_UPDATED: 'Profile updated successfully.',
  ADDRESS_ADDED: 'Address added successfully.',
  ADDRESS_UPDATED: 'Address updated successfully.',
  ADDRESS_DELETED: 'Address deleted successfully.',
  
  // Wishlist
  ITEM_ADDED_TO_WISHLIST: 'Item added to wishlist.',
  ITEM_REMOVED_FROM_WISHLIST: 'Item removed from wishlist.',
  
  // General
  SAVED_SUCCESSFULLY: 'Saved successfully.',
  UPDATED_SUCCESSFULLY: 'Updated successfully.',
  DELETED_SUCCESSFULLY: 'Deleted successfully.',
} as const

// ============================================================================
// QUERY KEYS
// ============================================================================
export const QUERY_KEYS = {
  // Categories
  CATEGORIES: 'categories',
  CATEGORY_BY_SLUG: (slug: string) => ['categories', 'slug', slug],
  
  // Products
  PRODUCTS: 'products',
  PRODUCT_BY_ID: (id: string) => ['products', 'id', id],
  PRODUCT_BY_SLUG: (slug: string) => ['products', 'slug', slug],
  PRODUCTS_BY_CATEGORY: (categoryId: string, filters?: Record<string, unknown>) => 
    ['products', 'category', categoryId, filters],
  FEATURED_PRODUCTS: 'products-featured',
  RECENTLY_VIEWED: 'products-recently-viewed',
  
  // Users
  USER_ME: 'user-me',
  USER_PROFILE: (userId: string) => ['user', 'profile', userId],
  USER_ADDRESSES: (userId: string) => ['user', 'addresses', userId],
  USER_ORDERS: (userId: string) => ['user', 'orders', userId],
  USER_WISHLIST: (userId: string) => ['user', 'wishlist', userId],
  
  // Cart
  CART_CURRENT: 'cart-current',
  CART_BY_USER: (userId: string) => ['cart', 'user', userId],
  
  // Media
  MEDIA_BY_ID: (id: string) => ['media', 'id', id],
  MEDIA_BY_SLUG: (slug: string) => ['media', 'slug', slug],
  
  // Reviews
  REVIEWS_BY_PRODUCT: (productId: string) => ['reviews', 'product', productId],
  REVIEWS_BY_USER: (userId: string) => ['reviews', 'user', userId],
  
  // Global settings
  GLOBAL_SETTINGS: 'global-settings',
  HEADER_SETTINGS: 'header-settings',
  FOOTER_SETTINGS: 'footer-settings',
} as const

// ============================================================================
// PAGINATION
// ============================================================================
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE: 1,
  LARGE_PAGE_SIZE: 24,
  SMALL_PAGE_SIZE: 6,
} as const

// ============================================================================
// CACHE DURATIONS (in milliseconds)
// ============================================================================
export const CACHE_DURATION = {
  SHORT: 2 * 60 * 1000,      // 2 minutes
  MEDIUM: 5 * 60 * 1000,     // 5 minutes
  LONG: 15 * 60 * 1000,      // 15 minutes
  VERY_LONG: 60 * 60 * 1000, // 1 hour
  STATIC: 24 * 60 * 60 * 1000, // 24 hours
} as const

// ============================================================================
// RETRY CONFIGURATION
// ============================================================================
export const RETRY_CONFIG = {
  DEFAULT_RETRIES: 3,
  RETRY_DELAY: 1000,
  MAX_RETRY_DELAY: 30000,
  NETWORK_ERROR_RETRIES: 5,
  SERVER_ERROR_RETRIES: 2,
  CLIENT_ERROR_RETRIES: 0,
} as const

// ============================================================================
// FORM VALIDATION
// ============================================================================
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\+]?[1-9][\d]{0,15}$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 500,
  TITLE_MAX_LENGTH: 100,
} as const

// ============================================================================
// PRODUCT TYPES
// ============================================================================
export const PRODUCT_TYPES = {
  PERFUME: 'perfume',
  BATH_BODY: 'bath_body',
  COSMETICS: 'cosmetics',
  SKINCARE: 'skincare',
  GIFT_SET: 'gift_set',
} as const

export const GENDER_TYPES = {
  MEN: 'men',
  WOMEN: 'women',
  UNISEX: 'unisex',
} as const

// ============================================================================
// ORDER STATUS
// ============================================================================
export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
} as const

// ============================================================================
// BADGE TYPES
// ============================================================================
export const BADGE_TYPES = {
  NEW: 'new',
  BESTSELLER: 'bestseller',
  SALE: 'sale',
  LIMITED: 'limited',
  EXCLUSIVE: 'exclusive',
} as const

export const BADGE_COLORS = {
  RED: 'red',
  GREEN: 'green',
  BLUE: 'blue',
  ORANGE: 'orange',
  PURPLE: 'purple',
} as const

// ============================================================================
// PRICE RANGES
// ============================================================================
export const PRICE_RANGES = {
  UNDER_500: '0-500',
  RANGE_500_1000: '500-1000',
  RANGE_1000_2000: '1000-2000',
  ABOVE_2000: '2000+',
} as const

// ============================================================================
// SORT OPTIONS
// ============================================================================
export const SORT_OPTIONS = {
  TITLE_ASC: 'title',
  TITLE_DESC: '-title',
  PRICE_ASC: 'priceInUSD',
  PRICE_DESC: '-priceInUSD',
  RATING_DESC: '-averageRating',
  NEWEST: '-createdAt',
  OLDEST: 'createdAt',
} as const

// ============================================================================
// ENVIRONMENT VARIABLES
// ============================================================================
export const ENV = {
  NODE_ENV: process.env.NODE_ENV,
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  IS_TEST: process.env.NODE_ENV === 'test',
  API_URL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  DATABASE_URI: process.env.DATABASE_URI,
} as const

// ============================================================================
// FEATURE FLAGS
// ============================================================================
export const FEATURES = {
  VIRTUAL_SCROLLING: process.env.NEXT_PUBLIC_ENABLE_VIRTUAL_SCROLL === 'true',
  INFINITE_QUERIES: process.env.NEXT_PUBLIC_ENABLE_INFINITE_QUERIES === 'true',
  ERROR_BOUNDARIES: process.env.NODE_ENV === 'production',
  ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
  DEBUG_MODE: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
} as const

// ============================================================================
// PERFORMANCE CONFIGURATION
// ============================================================================
export const PERFORMANCE = {
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 1000,
  IMAGE_QUALITY: 90,
  LAZY_LOAD_THRESHOLD: 0.1,
  VIRTUAL_SCROLL_ITEM_HEIGHT: 300,
  VIRTUAL_SCROLL_OVERSCAN: 5,
} as const

// ============================================================================
// AUTH & SESSION CONFIGURATION
// ============================================================================
export const AUTH = {
  // Token expiration in seconds (14 days)
  TOKEN_EXPIRATION: 1209600, // 14 * 24 * 60 * 60
  // Session cookie name
  SESSION_COOKIE: 'payload-token',
  // Max age for session cookies in milliseconds
  SESSION_MAX_AGE: 14 * 24 * 60 * 60 * 1000, // 14 days
} as const

// ============================================================================
// RATE LIMITING CONFIGURATION
// ============================================================================
export const RATE_LIMIT = {
  // Auth endpoints: 5 attempts per 15 minutes
  AUTH: {
    INTERVAL: 15 * 60 * 1000, // 15 minutes
    MAX_ATTEMPTS: 5,
  },
  // Password reset: 3 attempts per hour
  PASSWORD_RESET: {
    INTERVAL: 60 * 60 * 1000, // 1 hour
    MAX_ATTEMPTS: 3,
  },
  // API calls: 100 requests per minute
  API: {
    INTERVAL: 60 * 1000, // 1 minute
    MAX_ATTEMPTS: 100,
  },
  // OTP send: 3 requests per 15 minutes per phone number
  OTP_SEND: {
    INTERVAL: 15 * 60 * 1000, // 15 minutes
    MAX_ATTEMPTS: 3,
  },
  // OTP verify: 5 attempts per OTP (handled in OTP collection)
  OTP_VERIFY: {
    MAX_ATTEMPTS: 5, // Per OTP record
    LOCKOUT_TIME: 10 * 60 * 1000, // 10 minutes lockout after max attempts
  },
  // OTP resend: 3 resends per hour per phone number
  OTP_RESEND: {
    INTERVAL: 60 * 60 * 1000, // 1 hour
    MAX_ATTEMPTS: 3,
  },
} as const

// ============================================================================
// TIME CONSTANTS (in milliseconds)
// ============================================================================
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  // Common intervals
  FIVE_MINUTES: 5 * 60 * 1000,
  FIFTEEN_MINUTES: 15 * 60 * 1000,
  THIRTY_MINUTES: 30 * 60 * 1000,
} as const

// ============================================================================
// THEME CONFIGURATION
// ============================================================================
export const THEME = {
  // Breakpoints (in pixels)
  BREAKPOINTS: {
    SMALL: 768,
    MEDIUM: 1024,
    LARGE: 1440,
  },
  // Colors
  COLORS: {
    // Base colors
    BASE_0: 'rgb(255, 255, 255)',
    BASE_100: 'rgb(235, 235, 235)',
    BASE_500: 'rgb(128, 128, 128)',
    BASE_850: 'rgb(34, 34, 34)',
    BASE_1000: 'rgb(0, 0, 0)',
    // Error color
    ERROR_500: 'rgb(255, 111, 118)',
    // Perfume note intensity colors (Tailwind classes)
    PERFUME_NOTES: {
      TOP: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      MIDDLE: 'bg-orange-100 text-orange-800 border-orange-200',
      BASE: 'bg-amber-100 text-amber-800 border-amber-200',
      DEFAULT: 'bg-gray-100 text-gray-800 border-gray-200',
    },
  },
  // Default theme
  DEFAULT_THEME: 'light',
  // Available themes
  THEMES: {
    LIGHT: 'light',
    DARK: 'dark',
  },
} as const

// ============================================================================
// IMAGE CONFIGURATION
// ============================================================================
export const IMAGE = {
  // Quality (0-100)
  QUALITY: 90,
  // Supported formats
  FORMATS: ['image/avif', 'image/webp'],
  // Device sizes (in pixels)
  DEVICE_SIZES: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  // Image sizes (in pixels)
  IMAGE_SIZES: [16, 32, 48, 64, 96, 128, 256, 384],
  // Minimum cache TTL (in seconds)
  MIN_CACHE_TTL: 60,
  // Transition duration (in milliseconds)
  TRANSITION_DURATION: 300,
} as const

// ============================================================================
// TYPE EXPORTS
// ============================================================================
export type CollectionSlug = typeof COLLECTIONS[keyof typeof COLLECTIONS]
export type ProductType = typeof PRODUCT_TYPES[keyof typeof PRODUCT_TYPES]
export type GenderType = typeof GENDER_TYPES[keyof typeof GENDER_TYPES]
export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS]
export type BadgeType = typeof BADGE_TYPES[keyof typeof BADGE_TYPES]
export type BadgeColor = typeof BADGE_COLORS[keyof typeof BADGE_COLORS]
export type SortOption = typeof SORT_OPTIONS[keyof typeof SORT_OPTIONS]
export type PriceRange = typeof PRICE_RANGES[keyof typeof PRICE_RANGES]
export type SortFilterItem = { title: string; slug: string }