'use client'

import { FeaturesBlockClient } from './Component.client'
import type { FeaturesBlock as FeaturesBlockProps } from '@/payload-types'

export const FeaturesBlock: React.FC<
  FeaturesBlockProps & {
    id?: string
  }
> = (props) => {
  return <FeaturesBlockClient {...props} />
}

