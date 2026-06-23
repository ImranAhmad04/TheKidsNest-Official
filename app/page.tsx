'use client'

import { useState, useMemo } from 'react'
import { products } from '@/lib/products'
import Header from '@/components/Header'
import ProductFilters from '@/components/ProductFilters'
import ProductGrid from '@/components/ProductGrid'

export default function Home() {
  const [selectedBrand, setSelectedBrand] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedSystem, setSelectedSystem] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState<string>('')

  const brands = useMemo(() => {
    return Array.from(new Set(products.map(p => p.brand))).sort()
  }, [])

  const sizes = useMemo(() => {
    return Array.from(new Set(products.map(p => p.size))).sort()
  }, [])

  const systems = useMemo(() => {
    return Array.from(new Set(products.map(p => p.system))).sort()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesBrand = !selectedBrand || product.brand === selectedBrand
      const matchesSize = !selectedSize || product.size === selectedSize
      const matchesSystem = !selectedSystem || product.system === selectedSystem
      const matchesSearch = !searchTerm || 
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesBrand && matchesSize && matchesSystem && matchesSearch
    })
  }, [selectedBrand, selectedSize, selectedSystem, searchTerm])

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <Header onSearch={setSearchTerm} searchTerm={searchTerm} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <ProductFilters
              brands={brands}
              sizes={sizes}
              systems={systems}
              selectedBrand={selectedBrand}
              selectedSize={selectedSize}
              selectedSystem={selectedSystem}
              onBrandChange={setSelectedBrand}
              onSizeChange={setSelectedSize}
              onSystemChange={setSelectedSystem}
            />
          </aside>
          
          <section className="lg:col-span-3">
            <div className="mb-6">
              <p className="text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredProducts.length}</span> products
              </p>
            </div>
            <ProductGrid products={filteredProducts} />
          </section>
        </div>
      </div>
    </main>
  )
}
