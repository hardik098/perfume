'use client'

import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'
import Link from 'next/link'

export function DiscoverBanner() {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-black">
      {/* Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-striped opacity-5" />
      </div>
      
      {/* Content */}
      <div className="container relative z-10">
        <div className="max-w-2xl mx-auto text-center text-white space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-4 border border-white/20">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold">Premium Collection</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-white">
            DISCOVER THE ART OF
            <span className="block mt-2">PERFUMERY</span>
          </h2>
          
          <p className="text-lg md:text-xl text-gray-300 max-w-xl mx-auto">
            Our fragrances are your ultimate self-expression. Let&apos;s find your perfect scent and embark on an aromatic journey.
          </p>
          
          <div className="pt-6">
            <Button 
              asChild 
              size="lg" 
              className="bg-white text-black hover:bg-gray-100 font-bold shadow-xl px-8"
            >
              <Link href="/products">
                FRAGRANCES
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

