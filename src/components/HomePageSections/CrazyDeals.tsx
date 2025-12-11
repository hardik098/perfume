'use client'

import { Button } from '@/components/ui/button'
import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'

export function CrazyDealsSection() {
  const deals = [
    {
      title: '3 for ₹1298',
      description: 'Any 3 100ml Perfumes',
      bgColor: 'from-black to-gray-900',
      image: '🎁',
    },
    {
      title: '2 for ₹949',
      description: 'Any 2 100ml Perfumes',
      bgColor: 'from-gray-700 to-gray-800',
      image: '💎',
    },
    {
      title: '2 for ₹949',
      description: 'Premium Collection',
      bgColor: 'from-gray-600 to-gray-700',
      image: '✨',
    },
  ]

  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wide mb-2">
            CRAZY DEALS
          </h2>
          <div className="w-16 h-1 bg-black mx-auto mb-4" />
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Limited time offers on your favorite perfumes
          </p>
        </div>

        {/* Deals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {deals.map((deal, index) => (
            <div
              key={index}
              className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${deal.bgColor} p-8 text-white shadow-xl group hover:shadow-2xl transition-all duration-300`}
            >
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20 group-hover:scale-150 transition-transform duration-500" />
              
              <div className="relative z-10 text-center space-y-4">
                {/* Emoji/Icon */}
                <div className="text-6xl mb-4">{deal.image}</div>
                
                {/* Deal Title */}
                <h3 className="text-4xl font-bold mb-2">{deal.title}</h3>
                
                {/* Description */}
                <p className="text-lg mb-6">{deal.description}</p>
                
                {/* Shop Button */}
                <Button 
                  asChild 
                  size="lg" 
                  className="bg-white text-gray-900 hover:bg-gray-100 font-bold shadow-lg w-full"
                >
                  <Link href="/products">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    SHOP NOW
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

