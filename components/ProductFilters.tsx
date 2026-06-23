interface ProductFiltersProps {
  brands: string[]
  sizes: string[]
  systems: string[]
  selectedBrand: string
  selectedSize: string
  selectedSystem: string
  onBrandChange: (brand: string) => void
  onSizeChange: (size: string) => void
  onSystemChange: (system: string) => void
}

export default function ProductFilters({
  brands,
  sizes,
  systems,
  selectedBrand,
  selectedSize,
  selectedSystem,
  onBrandChange,
  onSizeChange,
  onSystemChange,
}: ProductFiltersProps) {
  return (
    <div className="space-y-6 bg-white rounded-lg shadow-sm p-6 h-fit sticky top-24">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Brand</h3>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
            <input
              type="radio"
              checked={selectedBrand === ''}
              onChange={() => onBrandChange('')}
              className="w-4 h-4 text-indigo-600"
            />
            <span className="ml-3 text-gray-700">All Brands</span>
          </label>
          {brands.map((brand) => (
            <label key={brand} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
              <input
                type="radio"
                checked={selectedBrand === brand}
                onChange={() => onBrandChange(brand)}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="ml-3 text-gray-700">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Size</h3>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
            <input
              type="radio"
              checked={selectedSize === ''}
              onChange={() => onSizeChange('')}
              className="w-4 h-4 text-indigo-600"
            />
            <span className="ml-3 text-gray-700">All Sizes</span>
          </label>
          {sizes.map((size) => (
            <label key={size} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
              <input
                type="radio"
                checked={selectedSize === size}
                onChange={() => onSizeChange(size)}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="ml-3 text-gray-700">{size}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Type</h3>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
            <input
              type="radio"
              checked={selectedSystem === ''}
              onChange={() => onSystemChange('')}
              className="w-4 h-4 text-indigo-600"
            />
            <span className="ml-3 text-gray-700">All Types</span>
          </label>
          {systems.map((system) => (
            <label key={system} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
              <input
                type="radio"
                checked={selectedSystem === system}
                onChange={() => onSystemChange(system)}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="ml-3 text-gray-700">{system}</span>
            </label>
          ))}
        </div>
      </div>

      {(selectedBrand || selectedSize || selectedSystem) && (
        <button
          onClick={() => {
            onBrandChange('')
            onSizeChange('')
            onSystemChange('')
          }}
          className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded-lg transition"
        >
          Clear Filters
        </button>
      )}
    </div>
  )
}
