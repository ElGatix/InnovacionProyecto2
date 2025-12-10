// src/pages/QueuePage.jsx
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQueue } from '../hooks/useQueue'
import { useAuth } from '../hooks/useAuth'
import QueueStatus from '../components/queue/QueueStatus'
import LoadingScreen from '../components/shared/LoadingScreen'
import EmptyState from '../components/shared/EmptyState'
import { ArrowLeft, AlertCircle, Store, Receipt } from 'lucide-react'
import { formatDate } from '../lib/utils'

const QueuePage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { queueEntry, loading, error } = useQueue(id)

  if (!isAuthenticated) {
    navigate('/auth/login')
    return null
  }

  if (loading) {
    return <LoadingScreen message="Cargando información de la fila..." />
  }

  if (error || !queueEntry) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Error al cargar la información"
          description="No pudimos cargar la información de tu turno en la fila."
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

  const { restaurant, order } = queueEntry

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate('/orders')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver a Mis Órdenes</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-700 mb-2">
                Tu Turno en Fila
              </h1>
              <p className="text-gray-500">
                {formatDate(queueEntry.joined_at)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Queue Status */}
        <QueueStatus queueEntry={queueEntry} />

        {/* Restaurant Info */}
        {restaurant && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-100 p-3 rounded-full">
                <Store className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-700">
                  {restaurant.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {restaurant.category}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* View Order Button */}
        {order && order.id && (
          <Link
            to={`/order/${order.id}`}
            className="block w-full bg-gray-700 text-white py-4 rounded-lg hover:bg-gray-600 transition-colors text-center font-medium items-center justify-center space-x-2"
          >
            <Receipt className="w-5 h-5" />
            <span>Ver Detalles de la Orden</span>
          </Link>
        )}
        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">
            💡 Instrucciones
          </h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Mantén esta página abierta para recibir actualizaciones</li>
            <li>• Recibirás una notificación cuando tu orden esté lista</li>
            <li>• Dirígete al mostrador cuando sea tu turno</li>
            <li>• Ten tu código de retiro listo</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default QueuePage