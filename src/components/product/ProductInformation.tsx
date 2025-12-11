'use client'

import { RichText } from '@/components/RichText'
import { cn } from '@/utilities/cn'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { Award, CheckCircle, Shield, Truck } from 'lucide-react'
import React, { useState } from 'react'

interface ProductInformationProps {
  keyBenefits?: SerializedEditorState
  howToUse?: SerializedEditorState
  ingredients?: SerializedEditorState
}

export const ProductInformation: React.FC<ProductInformationProps> = ({
  keyBenefits,
  howToUse,
  ingredients,
}) => {
  const [activeTab, setActiveTab] = useState<'benefits' | 'usage' | 'ingredients'>('benefits')

  const tabs = [
    { id: 'benefits', label: 'Key Benefits', content: keyBenefits },
    { id: 'usage', label: 'How To Use', content: howToUse },
    { id: 'ingredients', label: 'Ingredients', content: ingredients },
  ].filter((tab): tab is { id: string; label: string; content: SerializedEditorState } => Boolean(tab.content))

  if (tabs.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Information</h2>
         <p className="text-gray-600">
           Learn more about this product&apos;s features and benefits
         </p>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
               onClick={() => setActiveTab(tab.id as 'benefits' | 'usage' | 'ingredients')}
              className={cn(
                'py-3 px-1 border-b-2 font-semibold text-sm transition-colors',
                activeTab === tab.id
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[200px] bg-white rounded-lg border border-gray-200 p-6">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={cn(
              'transition-all duration-300',
              activeTab === tab.id ? 'opacity-100 block' : 'opacity-0 hidden'
            )}
          >
             <div className="prose max-w-none prose-headings:text-gray-900 prose-p:text-gray-700">
               <RichText data={tab.content} />
             </div>
          </div>
        ))}
      </div>

      {/* Trust Badges */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Choose This Product?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Quality Assured</h4>
              <p className="text-sm text-gray-600">Premium quality products</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Safe & Tested</h4>
              <p className="text-sm text-gray-600">Dermatologically tested</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Truck className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Fast Delivery</h4>
              <p className="text-sm text-gray-600">Quick & reliable shipping</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
              <Award className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Award Winning</h4>
              <p className="text-sm text-gray-600">Recognized excellence</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
