import { Product } from '@/lib/products'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden border border-gray-200 hover:border-indigo-300">
      <div className="bg-gradient-to-br from-indigo-100 to-indigo-50 p-6 h-48 flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-2">🍼</p>
          <p className="text-sm text-gray-600 font-medium">{product.system}</p>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-3">
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">{product.brand}</p>
          <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-2">{product.productName}</h3>
        </div>

        <div className="space-y-2 mb-4 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Size:</span>
            <span className="font-semibold text-gray-900">{product.size}</span>
          </div>
          <div className="flex justify-between">
            <span>Weight:</span>
            <span className="font-semibold text-gray-900">{product.weightRange}</span>
          </div>
          <div className="flex justify-between">
            <span>Pack Qty:</span>
            <span className="font-semibold text-gray-900">{product.packQty}</span>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 mt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-gray-600 text-sm">Price</span>
            <span className="text-2xl font-bold text-indigo-600">{product.price} <span className="text-sm font-normal text-gray-600">BDT</span></span>
          </div>
          <button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  )
}
