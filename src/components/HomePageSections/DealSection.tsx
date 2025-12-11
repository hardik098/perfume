'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ShoppingBag, Sparkles } from 'lucide-react'
import Link from 'next/link'

export function DealSection() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Deal 1 */}
          <div className="relative overflow-hidden rounded-2xl bg-black p-8 md:p-10 text-white shadow-xl border-2 border-black">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
            <div className="relative z-10">
              <Badge className="bg-white/20 text-white border-white/30 mb-4">
                <Sparkles className="w-3 h-3 mr-1" />
                Limited Offer
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-3">
                Buy Any 3
                <span className="block text-5xl md:text-6xl mt-2">100ml</span>
                <span className="block text-2xl md:text-3xl">PERFUMES</span>
              </h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-sm">for just</span>
                <span className="text-4xl md:text-5xl font-bold">₹1298</span>
              </div>
              <Button asChild size="lg" className="bg-white text-black hover:bg-gray-100 font-bold shadow-lg">
                <Link href="/products">
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  SHOP NOW
                </Link>
              </Button>
            </div>
          </div>

          {/* Deal 2 */}
          <div className="relative overflow-hidden rounded-2xl bg-gray-800 p-8 md:p-10 text-white shadow-xl border-2 border-gray-800">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
            <div className="relative z-10">
              <Badge className="bg-white/20 text-white border-white/30 mb-4">
                <Sparkles className="w-3 h-3 mr-1" />
                Best Value
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-3">
                Buy Any 2
                <span className="block text-5xl md:text-6xl mt-2">100ml</span>
                <span className="block text-2xl md:text-3xl">PERFUMES</span>
              </h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-sm">for just</span>
                <span className="text-4xl md:text-5xl font-bold">₹949</span>
              </div>
              <Button asChild size="lg" className="bg-white text-black hover:bg-gray-100 font-bold shadow-lg">
                <Link href="/products">
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  SHOP NOW
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

