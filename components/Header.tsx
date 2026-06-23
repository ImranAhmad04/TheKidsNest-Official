interface HeaderProps {
  onSearch: (term: string) => void
  searchTerm: string
}

export default function Header({ onSearch, searchTerm }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-indigo-600">TheKidsNest</h1>
              <p className="text-gray-600 text-sm">Premium Baby Diapers & Products</p>
            </div>
            <div className="text-right">
              <p className="text-2xl">👶</p>
            </div>
          </div>
          
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search products by brand or name..."
              value={searchTerm}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </header>
  )
}
