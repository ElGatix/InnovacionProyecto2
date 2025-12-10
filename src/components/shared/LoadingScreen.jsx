// src/components/shared/LoadingScreen.jsx
import { Loader2 } from 'lucide-react'

const LoadingScreen = ({ message = 'Cargando...' }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-gray-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-lg">{message}</p>
      </div>
    </div>
  )
}

export default LoadingScreen