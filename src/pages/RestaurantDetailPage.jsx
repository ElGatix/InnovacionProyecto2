// src/pages/RestaurantDetailPage.jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useRestaurant } from '../hooks/useRestaurants'
import { useCart } from '../hooks/useCart'
import MenuItemCard from '../components/restaurant/MenuItemCard'
import CartModal from '../components/restaurant/CartModal'
import LoadingScreen from '../components/shared/LoadingScreen'
import EmptyState from '../components/shared/EmptyState'
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  MapPin, 
  AlertCircle,
  ShoppingCart 
} from 'lucide-react'
import { formatWaitTime } from '../lib/utils'
import { toast } from 'sonner'

const RestaurantDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { restaurant, menu, reviews, loading, error, refresh } = useRestaurant(id)
  const { 
    addItem, 
    items, 
    itemCount, 
    restaurantId: cartRestaurantId 
  } = useCart()
  
  const [cartModalOpen, setCartModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Obtener categorías únicas del menú
  const categories = ['all', ...new Set(menu.map(item => item.category))]

  // Filtrar menú por categoría
  const filteredMenu = selectedCategory === 'all'
    ? menu
    : menu.filter(item => item.category === selectedCategory)

  // Agrupar items por categoría para mostrar
  const menuByCategory = filteredMenu.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = []
    }
    acc[item.category].push(item)
    return acc
  }, {})

  const handleAddToCart = (item) => {
    const result = addItem(item, restaurant)
    
    if (result.success) {
      toast.success(`${item.name} agregado al carrito`)
    } else {
      toast.error(result.message)
    }
  }

  // Verificar si se puede agregar items de este restaurante
  const canAddItems = !cartRestaurantId || cartRestaurantId === id

  if (loading) {
    return <LoadingScreen message="Cargando restaurante..." />
  }

  if (error || !restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Error al cargar el restaurante"
          description="No pudimos cargar la información del restaurante. Por favor intenta de nuevo."
          action={
            <button
              onClick={() => navigate('/restaurants')}
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Volver a Restaurantes
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate('/restaurants')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver a restaurantes</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between">
            {/* Restaurant Info */}
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-700">
                  {restaurant.name}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    restaurant.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {restaurant.is_active ? 'Abierto' : 'Cerrado'}
                </span>
              </div>

              <p className="text-gray-600 mb-4">
                {restaurant.description}
              </p>

              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {/* Rating */}
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-semibold text-gray-700">
                    {restaurant.rating > 0 ? restaurant.rating.toFixed(1) : 'Nuevo'}
                  </span>
                  {restaurant.total_reviews > 0 && (
                    <span className="text-gray-500">
                      ({restaurant.total_reviews} reseñas)
                    </span>
                  )}
                </div>

                {/* Prep Time */}
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span>{formatWaitTime(restaurant.average_prep_time)}</span>
                </div>

                {/* Price Range */}
                <div className="text-gray-600 font-medium">
                  {restaurant.price_range}
                </div>

                {/* Category */}
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                  {restaurant.category}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {/* Category Filter */}
            <div className="bg-white rounded-lg shadow-md p-4 mb-6">
              <div className="flex items-center space-x-2 overflow-x-auto">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-gray-700 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cat === 'all' ? 'Todas' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items */}
            {filteredMenu.length > 0 ? (
              <div className="space-y-6">
                {Object.entries(menuByCategory).map(([category, items]) => (
                  <div key={category}>
                    <h2 className="text-2xl font-bold text-gray-700 mb-4">
                      {category}
                    </h2>
                    <div className="space-y-4">
                      {items.map(item => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          onAddToCart={handleAddToCart}
                          disabled={!canAddItems}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={AlertCircle}
                title="No hay items disponibles"
                description="Este restaurante no tiene items en el menú en este momento."
              />
            )}
          </div>

          {/* Sidebar - Cart Summary (Desktop) */}
          {itemCount > 0 && (
            <div className="hidden lg:block w-80">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-700">
                    Tu Pedido
                  </h3>
                  <span className="bg-gray-700 text-white text-sm font-bold px-3 py-1 rounded-full">
                    {itemCount}
                  </span>
                </div>
                <button
                  onClick={() => setCartModalOpen(true)}
                  className="w-full bg-gray-700 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Ver Carrito
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Button (Mobile) */}
      {itemCount > 0 && (
        <button
          onClick={() => setCartModalOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 bg-gray-700 text-white p-4 rounded-full shadow-lg hover:bg-gray-600 transition-colors z-40"
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {itemCount}
            </span>
          </div>
        </button>
      )}

      {/* Cart Modal */}
      <CartModal
        isOpen={cartModalOpen}
        onClose={() => setCartModalOpen(false)}
        restaurantId={id}
      />
    </div>
  )
}

export default RestaurantDetailPage