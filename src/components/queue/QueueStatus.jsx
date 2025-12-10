// src/components/queue/QueueStatus.jsx
import { Clock, Users, CheckCircle, XCircle } from 'lucide-react'
import { formatWaitTime } from '../../lib/utils'

const QueueStatus = ({ queueEntry }) => {
  const { status, position, estimated_wait_minutes, queue_number } = queueEntry

  const getStatusConfig = () => {
    switch (status) {
      case 'waiting':
        return {
          icon: Clock,
          color: 'blue',
          bgColor: 'bg-blue-100',
          textColor: 'text-blue-700',
          title: 'En Espera',
          description: 'Tu orden está siendo preparada'
        }
      case 'ready':
        return {
          icon: CheckCircle,
          color: 'green',
          bgColor: 'bg-green-100',
          textColor: 'text-green-700',
          title: '¡Orden Lista!',
          description: 'Tu orden está lista para recoger'
        }
      case 'completed':
        return {
          icon: CheckCircle,
          color: 'green',
          bgColor: 'bg-green-100',
          textColor: 'text-green-700',
          title: 'Completada',
          description: 'Orden entregada exitosamente'
        }
      case 'cancelled':
        return {
          icon: XCircle,
          color: 'red',
          bgColor: 'bg-red-100',
          textColor: 'text-red-700',
          title: 'Cancelada',
          description: 'La orden fue cancelada'
        }
      default:
        return {
          icon: Clock,
          color: 'gray',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          title: 'Procesando',
          description: 'Procesando tu orden'
        }
    }
  }

  const statusConfig = getStatusConfig()
  const StatusIcon = statusConfig.icon

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Status Header */}
      <div className="flex items-center space-x-4 mb-6">
        <div className={`${statusConfig.bgColor} p-4 rounded-full`}>
          <StatusIcon className={`w-8 h-8 ${statusConfig.textColor}`} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-700">
            {statusConfig.title}
          </h2>
          <p className="text-gray-500">
            {statusConfig.description}
          </p>
        </div>
      </div>

      {/* Queue Info */}
      <div className="grid grid-cols-2 gap-4">
        {/* Queue Number */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-500 mb-1">Número de Turno</p>
          <p className="text-3xl font-bold text-gray-700">
            #{queue_number}
          </p>
        </div>

        {/* Position */}
        {status === 'waiting' && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Posición en Fila</p>
            <div className="flex items-center space-x-2">
              <Users className="w-6 h-6 text-gray-600" />
              <p className="text-3xl font-bold text-gray-700">
                {position || 1}
              </p>
            </div>
          </div>
        )}

        {/* Estimated Wait Time */}
        {status === 'waiting' && estimated_wait_minutes && (
          <div className="bg-gray-50 p-4 rounded-lg col-span-2">
            <p className="text-sm text-gray-500 mb-1">Tiempo Estimado</p>
            <div className="flex items-center space-x-2">
              <Clock className="w-6 h-6 text-gray-600" />
              <p className="text-2xl font-bold text-gray-700">
                {formatWaitTime(estimated_wait_minutes)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ready Message */}
      {status === 'ready' && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-semibold text-center">
            🎉 Tu orden está lista. Dirígete al mostrador para recogerla.
          </p>
        </div>
      )}
    </div>
  )
}

export default QueueStatus