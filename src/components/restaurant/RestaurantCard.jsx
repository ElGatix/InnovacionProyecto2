// src/components/restaurant/RestaurantCard.jsx
import { Link } from 'react-router-dom'
import { Star, Clock, ChefHat } from 'lucide-react'
import { formatWaitTime } from '../../lib/utils'

const RestaurantCard = ({ restaurant }) => {
  const {
    id,
    name,
    category,
    description,
    logo_url,
    rating,
    total_reviews,
    price_range,
    average_prep_time,
    is_active
  } = restaurant

  // Calcular si está abierto (simplificado)
  const isOpen = is_active

  return (
    <Link
      to={`/restaurant/${id}`}
      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
    >
      {/* Image */}
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {logo_url ? (
          <img
            src={logo_url}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <ChefHat className="w-20 h-20 text-gray-300" />
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isOpen
                ? 'bg-green-500 text-white'
                : 'bg-gray-500 text-white'
            }`}
          >
            {isOpen ? 'Abierto' : 'Cerrado'}
          </span>
        </div>

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white text-gray-700">
            {category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Name & Price Range */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-700 group-hover:text-gray-900">
            {name}
          </h3>
          <span className="text-gray-600 font-medium">
            {price_range}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">
          {description}
        </p>

        {/* Info Row */}
        <div className="flex items-center justify-between text-sm">
          {/* Rating */}
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="font-semibold text-gray-700">
              {rating > 0 ? rating.toFixed(1) : 'Nuevo'}
            </span>
            {total_reviews > 0 && (
              <span className="text-gray-500">
                ({total_reviews})
              </span>
            )}
          </div>

          {/* Prep Time */}
          <div className="flex items-center space-x-1 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{formatWaitTime(average_prep_time)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default RestaurantCard