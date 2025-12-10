// src/components/restaurant/CartModal.jsx
import { X, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { formatPrice } from '../../lib/utils'
import { toast } from 'sonner'

const CartModal = ({ isOpen, onClose, restaurantId }) => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const {
    items,
    restaurantName,
    subtotal,
    tax,
    total,
    itemCount,
    removeItem,
    updateQuantity,
    clearCart,
    checkout
  } = useCart()

  // src/components/restaurant/CartModal.jsx
const handleCheckout = async () => {
  if (!isAuthenticated) {
    toast.info('Inicia sesión para continuar')
    onClose()
    navigate('/auth/login')
    return
  }

  try {
    const result = await checkout()
    
    if (result.error) {
      toast.error('Error al procesar el pedido')
      console.error('Checkout error:', result.error)
      return
    }

    if (result.queueEntry && result.order) {
      console.log('Checkout successful:', result) // ← Debug
      toast.success('¡Pedido realizado exitosamente!')
      onClose()
      
      // Redirigir a la página de la ORDEN, no de la queue
      navigate(`/order/${result.order.id}`)
    }
  } catch (error) {
    console.error('Checkout error:', error)
    toast.error('Error inesperado al procesar el pedido')
  }
}

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center">
      <div 
        className="bg-white w-full md:max-w-2xl md:rounded-lg shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <ShoppingCart className="w-6 h-6 text-gray-700" />
            <div>
              <h2 className="text-xl font-bold text-gray-700">
                Tu Pedido
              </h2>
              {restaurantName && (
                <p className="text-sm text-gray-500">{restaurantName}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Tu carrito está vacío</p>
              <p className="text-sm text-gray-400">
                Agrega items del menú para comenzar
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start space-x-4 pb-4 border-b last:border-b-0"
                >
                  {/* Item Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-700 mb-1">
                      {item.name}
                    </h3>
                    {item.special_instructions && (
                      <p className="text-xs text-gray-500 mb-2">
                        Nota: {item.special_instructions}
                      </p>
                    )}
                    <p className="text-sm font-medium text-gray-600">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <span className="w-8 text-center font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      disabled={item.quantity >= 10}
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>

                  {/* Subtotal & Remove */}
                  <div className="flex flex-col items-end space-y-2">
                    <p className="font-bold text-gray-700">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Summary & Checkout */}
        {items.length > 0 && (
          <div className="border-t p-6 space-y-4">
            {/* Summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>IVA (12%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-700 pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                onClick={clearCart}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Vaciar Carrito
              </button>
              <button
                onClick={handleCheckout}
                className="flex-1 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                Hacer Pedido ({itemCount})
              </button>
            </div>

            {!isAuthenticated && (
              <p className="text-sm text-gray-500 text-center">
                Inicia sesión para completar tu pedido
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CartModal