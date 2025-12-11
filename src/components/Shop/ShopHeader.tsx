interface ShopHeaderProps {
  title: string
  description?: string
  productCount: number
}

export function ShopHeader({ title, description, productCount }: ShopHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{title}</h1>
            {description && <p className="text-lg text-gray-600 mb-2">{description}</p>}
            <p className="text-lg text-gray-600">{productCount} products</p>
          </div>
        </div>
      </div>
    </div>
  )
}
