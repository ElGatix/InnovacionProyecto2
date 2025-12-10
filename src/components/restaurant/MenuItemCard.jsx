// src/components/restaurant/MenuItemCard.jsx
import { useState } from 'react'
import { Plus, Minus, ShoppingCart } from 'lucide-react'
import { formatPrice } from '../../lib/utils'

const MenuItemCard = ({ item, onAddToCart, disabled }) => {
  const [quantity, setQuantity] = useState(1)
  const [instructions, setInstructions] = useState('')
  const [showInstructions, setShowInstructions] = useState(false)
  const [imageError, setImageError] = useState(false)

  const {
    name,
    description,
    price,
    image_url,
    is_available,
    is_popular,
    category
  } = item

  const handleAddToCart = () => {
    onAddToCart({
      ...item,
      quantity,
      special_instructions: instructions.trim()
    })
    
    setQuantity(1)
    setInstructions('')
    setShowInstructions(false)
  }

  const canAdd = is_available && !disabled

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${!is_available ? 'opacity-60' : ''}`}>
      <div className="md:flex">
        {/* Image */}
        <div className="md:w-48 h-48 md:h-auto flex-shrink-0 bg-gray-200 relative overflow-hidden">
          {image_url && !imageError ? (
            <img
              src={image_url}
              alt={name}
              className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <ShoppingCart className="w-16 h-16 text-gray-300" />
            </div>
          )}
          
          {/* Popular Badge */}
          {is_popular && (
            <div className="absolute top-3 left-3">
              <span className="bg-yellow-400 text-gray-800 text-xs font-bold px-3 py-1 rounded-full shadow-md">
                ⭐ Popular
              </span>
            </div>
          )}

          {/* Not Available Badge */}
          {!is_available && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full">
                No disponible
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-5">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-lg font-bold text-gray-700">
                  {name}
                </h3>
                {/* Category Tag */}
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {category}
                </span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                {description}
              </p>
            </div>
            <span className="text-xl font-bold text-gray-700 ml-4">
              {formatPrice(price)}
            </span>
          </div>

          {/* Quantity & Add to Cart */}
          {canAdd && (
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                {/* Quantity Controls */}
                <div className="flex items-center space-x-2 border border-gray-300 rounded-lg bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-100 transition-colors rounded-l-lg"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4 text-gray-600" />
                  </button>
                  <span className="w-10 text-center font-semibold text-gray-700">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                    className="p-2 hover:bg-gray-100 transition-colors rounded-r-lg"
                    disabled={quantity >= 10}
                  >
                    <Plus className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-gray-700 text-white px-4 py-2.5 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2 font-medium shadow-sm"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    Agregar • {formatPrice(price * quantity)}
                  </span>
                </button>
              </div>

              {/* Instructions Toggle */}
              {!showInstructions && (
                <button
                  onClick={() => setShowInstructions(true)}
                  className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  + Agregar instrucciones especiales
                </button>
              )}

              {/* Instructions Input */}
              {showInstructions && (
                <div className="pt-2">
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Ej: Sin cebolla, extra queso..."
                    className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-gray-500 focus:border-transparent resize-none"
                    rows="2"
                    maxLength={200}
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {instructions.length}/200 caracteres
                  </p>
                </div>
              )}
            </div>
          )}

          {!canAdd && is_available && (
            <p className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded-lg">
              No puedes agregar items de diferentes restaurantes
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default MenuItemCard