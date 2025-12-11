'use client'

import { RichText } from '@/components/RichText'
import { cn } from '@/utilities/cn'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { ChevronDown } from 'lucide-react'
import React, { useState } from 'react'

interface FAQ {
  question: string
  answer: SerializedEditorState
}

interface FAQAccordionProps {
  faqs: FAQ[]
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ faqs }) => {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set())

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems)
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index)
    } else {
      newOpenItems.add(index)
    }
    setOpenItems(newOpenItems)
  }

  const openAll = () => {
    setOpenItems(new Set(faqs.map((_, index) => index)))
  }

  const closeAll = () => {
    setOpenItems(new Set())
  }

  if (!faqs?.length) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600">
            Find answers to common questions about this product
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={openAll}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Open All
          </button>
          <button
            onClick={closeAll}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close All
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="border-2 border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
          >
            <button
              onClick={() => toggleItem(index)}
              className="w-full px-6 py-5 text-left bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 pr-4 text-lg">
                  Q. {faq.question}
                </h3>
                <ChevronDown
                  className={cn(
                    'w-6 h-6 text-gray-500 transition-transform flex-shrink-0',
                    openItems.has(index) && 'rotate-180'
                  )}
                />
              </div>
            </button>
            
            <div
              className={cn(
                'overflow-hidden transition-all duration-300 ease-in-out',
                openItems.has(index)
                  ? 'max-h-96 opacity-100'
                  : 'max-h-0 opacity-0'
              )}
            >
              <div className="px-6 py-5 bg-gray-50 border-t-2 border-gray-200">
               <div className="text-gray-700 prose max-w-none">
                 <RichText data={faq.answer} />
               </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Contact Support */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">
          Still have questions?
        </h3>
        <p className="text-blue-700 mb-4">
          Can&apos;t find the answer you&apos;re looking for? Our customer support team is here to help.
        </p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Contact Support
          </button>
          <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            Live Chat
          </button>
        </div>
      </div>
    </div>
  )
}
