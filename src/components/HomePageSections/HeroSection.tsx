'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Gift, ShoppingBag, Star, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export function HeroSection() {
  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-black text-white py-3 text-center">
        <div className="container flex items-center justify-center gap-2 text-sm md:text-base font-medium">
          <Gift className="w-5 h-5" />
          <span>🎁 FREE Gift on all PREPAID Orders</span>
        </div>
      </div>

      {/* Main Hero Banner */}
      <section className="relative bg-white border-b border-gray-200 overflow-hidden">
        <div className="container py-12 md:py-16">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 order-2 lg:order-1">
              <div className="space-y-4">
                <Badge className="bg-black text-white hover:bg-gray-800 border-black">
                  <Star className="w-3 h-3 mr-1 fill-white" />
                  New Arrival
                </Badge>
                
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-black leading-tight">
                  Premium Perfumes
                  <span className="block mt-2">
                    For Every Mood
                  </span>
                </h1>
                
                <p className="text-base md:text-lg text-gray-600 max-w-lg">
                  Discover luxury fragrances crafted with care. Experience the perfect blend of sophistication and elegance.
                </p>
              </div>

              {/* Quick CTAs */}
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-black hover:bg-gray-800 text-white shadow-lg">
                  <Link href="/products">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Shop Now
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-black text-black hover:bg-gray-100">
                  <Link href="/products">
                    View Collection
                  </Link>
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-black">500+</div>
                  <div className="text-xs md:text-sm text-gray-600">Products</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-black">50K+</div>
                  <div className="text-xs md:text-sm text-gray-600">Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-black flex items-center justify-center gap-1">
                    4.8 <Star className="w-5 h-5 fill-black text-black" />
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Rating</div>
                </div>
              </div>
            </div>

            {/* Right - Hero Image */}
            <div className="relative order-1 lg:order-2">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gray-100 aspect-[4/3] lg:aspect-square border-2 border-black">
                {/* Placeholder - Replace with actual hero image */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <div className="text-8xl">💐</div>
                    <div className="text-2xl font-bold text-black">Your Main Product</div>
                  </div>
                </div>
                
                {/* Floating Discount Badge */}
                <div className="absolute top-4 right-4 bg-black text-white rounded-full w-20 h-20 md:w-24 md:h-24 flex items-center justify-center shadow-xl">
                  <div className="text-center">
                    <div className="text-xl md:text-2xl font-bold">UPTO</div>
                    <div className="text-2xl md:text-3xl font-bold">50%</div>
                    <div className="text-xs font-semibold">OFF</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promotional Deals Bar */}
      <section className="bg-black text-white py-4 border-y-2 border-black">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 rounded-full p-2">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-lg">Get any 3 Perfumes</div>
                <div className="text-sm">for just ₹1298</div>
              </div>
            </div>
            <div className="hidden md:block h-12 w-px bg-white/30" />
            <div className="flex items-center gap-3">
              <div className="bg-white/20 rounded-full p-2">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-lg">Get any 2 Perfumes</div>
                <div className="text-sm">for just ₹949</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

