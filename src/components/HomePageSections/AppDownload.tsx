'use client'

import { Button } from '@/components/ui/button'
import { Gift, Percent, Smartphone } from 'lucide-react'
import Link from 'next/link'

export function AppDownloadSection() {
  return (
    <section className="py-16 bg-gray-50 border-t border-gray-100">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-black">
              Shop Smart,
              <br />
              Shop <span className="font-bold">Exclusive!</span>
            </h2>
            
            <p className="text-lg text-gray-600">
              Get exclusive app deals for luxury savings!
            </p>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-black">Free Perfume</h4>
                  <p className="text-sm text-gray-600">On your first app order</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                  <Percent className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-black">Exclusive 30%</h4>
                  <p className="text-sm text-gray-600">Additional discount on app</p>
                </div>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              <Button 
                asChild 
                size="lg" 
                className="bg-black text-white hover:bg-gray-800"
              >
                <Link href="#" className="flex items-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  App Store
                </Link>
              </Button>
              
              <Button 
                asChild 
                size="lg" 
                variant="outline"
                className="border-2 border-gray-900"
              >
                <Link href="#" className="flex items-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                  </svg>
                  Google Play
                </Link>
              </Button>
            </div>
          </div>

          {/* Right - Phone Mockup */}
          <div className="relative">
            <div className="relative mx-auto w-full max-w-sm">
              {/* Phone Frame */}
              <div className="relative bg-black rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-white rounded-[2.5rem] overflow-hidden aspect-[9/19] border border-gray-200">
                  {/* Placeholder for app screenshot */}
                  <div className="h-full bg-gray-100 flex items-center justify-center">
                    <div className="text-center p-8">
                      <Smartphone className="w-20 h-20 text-black mx-auto mb-4" />
                      <p className="text-black font-semibold">App Screenshot</p>
                      <p className="text-sm text-gray-500 mt-2">Your app interface here</p>
                    </div>
                  </div>
                </div>
                {/* Notch */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full" />
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gray-400 rounded-full opacity-10 blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gray-400 rounded-full opacity-10 blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

