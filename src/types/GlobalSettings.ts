export interface TrustBadge {
  title: string
  description?: string | null
  icon?: string | null
  color?: 'green' | 'blue' | 'purple' | 'orange' | 'red' | 'yellow' | null
}

export interface ExclusiveOffer {
  title: string
  description: string
  price: number
  isActive?: boolean | null
  buttonText?: string | null
}

export interface ShippingInfo {
  freeShippingThreshold: number
  freeShippingText: string
  shippingIcon: string
}

export interface ProductPageSettings {
  showCustomerPhotos: boolean
  customerPhotosTitle: string
  showRelatedProducts: boolean
  showBestPairedWith: boolean
  showYouMayAlsoLike: boolean
}

export interface PersonalizationOptions {
  enablePersonalization?: boolean | null
  personalizationTitle?: string | null
  personalizationDescription?: string | null
  personalizationPrice?: number | null
  personalizationIcon?: string | null
}

export interface PersonalizationSettings {
  enablePersonalization?: boolean | null
  personalizationTitle?: string | null
  personalizationDescription?: string | null
  personalizationPrice?: number | null
  personalizationIcon?: string | null
}

export interface GlobalSettings {
  siteName: string
  siteDescription?: string
  trustBadges: TrustBadge[]
  exclusiveOffers: ExclusiveOffer[]
  shippingInfo: ShippingInfo
  productPageSettings: ProductPageSettings
  personalizationSettings: PersonalizationSettings
}
