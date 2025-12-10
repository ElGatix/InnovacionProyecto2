// src/components/queue/QueueVisualization.jsx
import { User, MapPin, Store } from 'lucide-react'

const QueueVisualization = ({ position, totalInQueue, restaurantName }) => {
  // Generar array de personas en la fila
  const queuePeople = Array.from({ length: Math.min(totalInQueue, 10) }, (_, i) => i + 1)
  
  // Si hay más de 10 personas, mostrar indicador
  const hasMore = totalInQueue > 10

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-bold text-gray-700 mb-2">
          Tu Posición en la Fila
        </h3>
        <p className="text-sm text-gray-500">
          {restaurantName}
        </p>
      </div>

      {/* Visualización de la Fila - Horizontal */}
      <div className="relative">
        {/* Línea de la fila */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-300 -translate-y-1/2" />
        
        {/* Personas en la fila */}
        <div className="relative flex items-center justify-between px-4 py-8">
          {queuePeople.map((pos) => (
            <div
              key={pos}
              className={`relative flex flex-col items-center transition-all duration-300 ${
                pos === position ? 'scale-110 z-10' : 'scale-100'
              }`}
            >
              {/* Persona */}
              <div
                className={`relative rounded-full p-3 transition-all ${
                  pos === position
                    ? 'bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg ring-4 ring-orange-200 animate-pulse'
                    : pos < position
                    ? 'bg-gray-300'
                    : 'bg-blue-100'
                }`}
              >
                <User
                  className={`w-6 h-6 ${
                    pos === position
                      ? 'text-white'
                      : pos < position
                      ? 'text-gray-500'
                      : 'text-blue-600'
                  }`}
                />
                
                {/* Badge "TÚ" */}
                {pos === position && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                    TÚ
                  </div>
                )}
              </div>

              {/* Número de posición */}
              <span
                className={`mt-2 text-xs font-semibold ${
                  pos === position
                    ? 'text-orange-600'
                    : pos < position
                    ? 'text-gray-400'
                    : 'text-blue-600'
                }`}
              >
                #{pos}
              </span>

              {/* Indicador de estado */}
              {pos < position && (
                <span className="text-xs text-gray-400 mt-1">✓</span>
              )}
            </div>
          ))}

          {/* Indicador de más personas */}
          {hasMore && (
            <div className="flex flex-col items-center">
              <div className="bg-gray-100 rounded-full p-3">
                <span className="text-gray-600 text-sm font-bold">
                  +{totalInQueue - 10}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-2">más</span>
            </div>
          )}
        </div>
      </div>

      {/* Visualización Vertical (Móvil) */}
      <div className="md:hidden mt-8">
        <div className="relative">
          {/* Línea vertical */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300" />
          
          {/* Personas en la fila vertical */}
          <div className="space-y-4">
            {queuePeople.slice(0, 8).map((pos) => (
              <div
                key={pos}
                className={`relative flex items-center space-x-4 transition-all ${
                  pos === position ? 'scale-105' : 'scale-100'
                }`}
              >
                {/* Persona */}
                <div
                  className={`relative rounded-full p-3 z-10 ${
                    pos === position
                      ? 'bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg ring-4 ring-orange-200'
                      : pos < position
                      ? 'bg-gray-300'
                      : 'bg-blue-100'
                  }`}
                >
                  <User
                    className={`w-5 h-5 ${
                      pos === position
                        ? 'text-white'
                        : pos < position
                        ? 'text-gray-500'
                        : 'text-blue-600'
                    }`}
                  />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`font-bold ${
                        pos === position
                          ? 'text-orange-600 text-lg'
                          : 'text-gray-600'
                      }`}
                    >
                      Posición #{pos}
                    </span>
                    {pos === position && (
                      <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        TÚ ESTÁS AQUÍ
                      </span>
                    )}
                    {pos < position && (
                      <span className="text-green-500 text-sm">✓ Atendido</span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {hasMore && (
              <div className="flex items-center space-x-4 pl-2">
                <div className="bg-gray-100 rounded-full p-3">
                  <span className="text-gray-600 text-sm font-bold">
                    +{totalInQueue - 8}
                  </span>
                </div>
                <span className="text-sm text-gray-500">personas más</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Leyenda */}
      <div className="mt-6 pt-4 border-t flex flex-wrap justify-center gap-4 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-full bg-gray-300" />
          <span className="text-gray-600">Ya atendidos</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-full bg-gradient-to-br from-orange-400 to-orange-600" />
          <span className="text-gray-600">Tú</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-full bg-blue-100" />
          <span className="text-gray-600">En espera</span>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500">Antes de ti</p>
          <p className="text-xl font-bold text-gray-700">{position - 1}</p>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <p className="text-xs text-orange-600">Tu posición</p>
          <p className="text-xl font-bold text-orange-600">{position}</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-blue-600">Después de ti</p>
          <p className="text-xl font-bold text-blue-600">{totalInQueue - position}</p>
        </div>
      </div>
    </div>
  )
}

export default QueueVisualization