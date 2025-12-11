'use client'

import { Badge, CreditCard, Heart, Shield } from 'lucide-react'

export function WhyChooseUs() {
  const features = [
    {
      icon: Heart,
      title: 'CRUELTY FREE',
      description: '100% Vegan & Cruelty Free Products',
    },
    {
      icon: CreditCard,
      title: 'PAYMENT OPTIONS',
      description: 'Multiple secure payment options',
    },
    {
      icon: Badge,
      title: 'AFFORDABLE LUXURY',
      description: 'Premium quality at great prices',
    },
    {
      icon: Shield,
      title: 'ORDER RETURN',
      description: 'Easy returns within 7 days',
    },
  ]

  return (
    <section className="py-16 bg-white border-y border-gray-100">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wide mb-2">
            WHY CHOOSE US?
          </h2>
          <div className="w-16 h-1 bg-black mx-auto" />
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="text-center space-y-3">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-black flex items-center justify-center">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wide text-black">
                  {feature.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

