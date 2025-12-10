// src/pages/RestaurantsPage.jsx
import { useState } from 'react'
import { useRestaurants } from '../hooks/useRestaurants'
import RestaurantCard from '../components/restaurant/RestaurantCard'
import RestaurantFilters from '../components/restaurant/RestaurantFilters'
import EmptyState from '../components/shared/EmptyState'
import LoadingScreen from '../components/shared/LoadingScreen'
import { UtensilsCrossed, AlertCircle } from 'lucide-react'

const RestaurantsPage = () => {
  const [filters, setFilters] = useState({
    search: '',
    category: ''
  })

  const { restaurants, loading, error, refresh } = useRestaurants(filters)

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: ''
    })
  }

  if (loading) {
    return <LoadingScreen message="Cargando restaurantes..." />
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Error al cargar restaurantes"
          description="Hubo un problema al cargar los restaurantes. Por favor intenta de nuevo."
          action={
            <button
              onClick={refresh}
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Reintentar
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-700 mb-2">
          Restaurantes
        </h1>
        <p className="text-gray-500">
          Explora nuestra selección de restaurantes y haz tu pedido
        </p>
      </div>

      {/* Filters */}
      <RestaurantFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Results Count */}
      {restaurants.length > 0 && (
        <p className="text-gray-600 mb-6">
          Mostrando {restaurants.length} restaurante{restaurants.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Restaurant Grid */}
      {restaurants.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map(restaurant => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={UtensilsCrossed}
          title="No se encontraron restaurantes"
          description={
            filters.search || filters.category
              ? "Intenta ajustar los filtros para ver más resultados."
              : "No hay restaurantes disponibles en este momento."
          }
          action={
            (filters.search || filters.category) && (
              <button
                onClick={handleClearFilters}
                className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Limpiar Filtros
              </button>
            )
          }
        />
      )}
    </div>
  )
}

export default RestaurantsPage