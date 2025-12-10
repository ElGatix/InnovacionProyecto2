// src/components/restaurant/RestaurantFilters.jsx
import { Search, X } from 'lucide-react'

const CATEGORIES = [
  { value: '', label: 'Todas' },
  { value: 'Comida Rápida', label: 'Comida Rápida' },
  { value: 'Asiática', label: 'Asiática' },
  { value: 'Mexicana', label: 'Mexicana' },
  { value: 'Saludable', label: 'Saludable' },
  { value: 'Italiana', label: 'Italiana' },
  { value: 'Postres', label: 'Postres' }
]

const RestaurantFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const hasActiveFilters = filters.search || filters.category

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar restaurantes..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="md:w-64">
          <select
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          >
            {CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center justify-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" />
            <span className="hidden md:inline">Limpiar</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default RestaurantFilters