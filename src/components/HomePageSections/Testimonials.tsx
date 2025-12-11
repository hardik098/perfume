'use client'

import { Star } from 'lucide-react'

export function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Sarah Johnson',
      avatar: '👩',
      rating: 5,
      text: 'The quality of these perfumes is outstanding! Long-lasting and smells amazing. Will definitely order again.',
    },
    {
      name: 'Michael Chen',
      avatar: '👨',
      rating: 5,
      text: 'Best online perfume store! Great variety and excellent customer service. Highly recommended!',
    },
    {
      name: 'Emily Davis',
      avatar: '👩‍🦰',
      rating: 5,
      text: 'Love the exclusive deals! The fragrances are luxurious and affordable. My go-to perfume shop!',
    },
    {
      name: 'David Wilson',
      avatar: '🧔',
      rating: 5,
      text: 'Premium quality perfumes at reasonable prices. Fast delivery and beautiful packaging!',
    },
  ]

  return (
    <section className="py-16 bg-white">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wide mb-2">
            WHAT OUR CUSTOMERS HAVE TO SAY
          </h2>
          <div className="w-16 h-1 bg-black mx-auto mb-4" />
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Don&apos;t just take our word for it, see what our customers are saying
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 space-y-4 hover:shadow-lg transition-shadow border border-gray-200"
            >
              {/* Rating */}
              <div className="flex gap-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-black text-black" />
                ))}
              </div>

              {/* Testimonial Text */}
              <p className="text-sm text-gray-700 leading-relaxed">
                &quot;{testimonial.text}&quot;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-2">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl border-2 border-gray-200">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-black text-sm">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500">Verified Customer</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

