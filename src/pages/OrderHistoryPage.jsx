// src/pages/OrderHistoryPage.jsx
import { Link } from 'react-router-dom'
import { useUserOrders } from '../hooks/useOrders'
import { useAuth } from '../hooks/useAuth'
import LoadingScreen from '../components/shared/LoadingScreen'
import EmptyState from '../components/shared/EmptyState'
import { Receipt, Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react'
import { formatDate, formatPrice } from '../lib/utils'

const OrderHistoryPage = () => {
  const { isAuthenticated } = useAuth()
  const { orders, loading, error } = useUserOrders()

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon={Receipt}
          title="Inicia sesión para ver tus órdenes"
          description="Debes iniciar sesión para ver el historial de tus órdenes."
          action={
            <Link
              to="/auth/login"
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Iniciar Sesión
            </Link>
          }
        />
      </div>
    )
  }

  if (loading) {
    return <LoadingScreen message="Cargando tus órdenes..." />
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon={XCircle}
          title="Error al cargar órdenes"
          description="Hubo un problema al cargar tu historial de órdenes."
        />
      </div>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'received':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'preparing':
        return <Clock className="w-5 h-5 text-blue-600" />
      case 'ready':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-gray-600" />
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'received':
        return 'Recibida'
      case 'preparing':
        return 'Preparando'
      case 'ready':
        return 'Lista'
      case 'completed':
        return 'Completada'
      case 'cancelled':
        return 'Cancelada'
      default:
        return status
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'received':
        return 'bg-yellow-100 text-yellow-700'
      case 'preparing':
        return 'bg-blue-100 text-blue-700'
      case 'ready':
        return 'bg-green-100 text-green-700'
      case 'completed':
        return 'bg-gray-100 text-gray-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-700 mb-2">
          Mis Órdenes
        </h1>
        <p className="text-gray-500">
          Historial completo de tus pedidos
        </p>
      </div>

      {/* Orders List */}
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/order/${order.id}`}
              className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-700">
                      {order.order_number}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {getStatusText(order.status)}
                    </span>
                  </div>
                  
                  {order.restaurant && (
                    <p className="text-gray-600 mb-1">
                      {order.restaurant.name}
                    </p>
                  )}
                  
                  <p className="text-sm text-gray-500">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-700">
                      {formatPrice(order.total)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {order.items?.length || 0} item(s)
                    </p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-gray-400" />
                </div>
              </div>

              {/* Items Preview */}
              {order.items && order.items.length > 0 && (
                <div className="border-t pt-4">
                  <div className="space-y-2">
                    {order.items.slice(0, 2).map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.quantity}x {item.menu_item_name}
                        </span>
                        <span className="text-gray-600">
                          {formatPrice(item.subtotal)}
                        </span>
                      </div>
                    ))}
                    {order.items.length > 2 && (
                      <p className="text-sm text-gray-500">
                        +{order.items.length - 2} más...
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Receipt}
          title="No tienes órdenes aún"
          description="Explora nuestros restaurantes y haz tu primer pedido."
          action={
            <Link
              to="/restaurants"
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Explorar Restaurantes
            </Link>
          }
        />
      )}
    </div>
  )
}

export default OrderHistoryPage