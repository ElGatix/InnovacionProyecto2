// src/layouts/AuthLayout.jsx
import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const AuthLayout = () => {
  const { isAuthenticated } = useAuth()

  // Si ya está autenticado, redirigir al home
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Logo en la parte superior */}
      <div className="py-6 px-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-700 text-center">
            QueueFree
          </h1>
        </div>
      </div>

      {/* Contenido de autenticación */}
      <div className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>

      {/* Footer simple */}
      <div className="py-6 text-center text-gray-500 text-sm">
        <p>&copy; 2024 QueueFree. Todos los derechos reservados.</p>
      </div>
    </div>
  )
}

export default AuthLayout