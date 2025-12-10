// src/components/shared/Header.jsx
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { ShoppingCart, User, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

const Header = () => {
  const { isAuthenticated, user, profile, signOut } = useAuth()
  const { itemCount, restaurantId } = useCart()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    const { error } = await signOut()
    
    if (error) {
      toast.error('Error al cerrar sesión')
    } else {
      toast.success('Sesión cerrada exitosamente')
      navigate('/', { replace: true })
    }
  }

  const handleCartClick = () => {
    if (itemCount > 0 && restaurantId) {
      // Si hay items, ir a la página del restaurante
      navigate(`/restaurant/${restaurantId}`)
    } else {
      // Si no hay items, ir a explorar restaurantes
      navigate('/restaurants')
    }
  }

  // src/components/shared/Header.jsx
// Agregar esta función dentro del componente Header:

const handleEmergencyReset = () => {
  if (window.confirm(
    '⚠️ Esto limpiará tu sesión y datos temporales.\n\n' +
    '¿Estás seguro de que quieres continuar?'
  )) {
    try {
      // Limpiar todo
      localStorage.clear()
      sessionStorage.clear()
      
      // Limpiar timers
      const highestId = setInterval(() => {}, 0)
      for (let i = 0; i < highestId; i++) {
        clearInterval(i)
        clearTimeout(i)
      }
      
      console.log('🧹 Reset de emergencia completado')
      
      // Redirigir al home
      window.location.href = '/'
    } catch (e) {
      console.error('Error en reset de emergencia:', e)
      window.location.reload()
    }
  }
}

// Agregar el botón solo en desarrollo
{process.env.NODE_ENV === 'development' && (
  <button
    onClick={handleEmergencyReset}
    className="fixed bottom-4 right-4 bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600 transition-colors z-50"
    title="Reset de Emergencia (Solo Desarrollo)"
  >
    🆘
  </button>
)}

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-700">
              QueueFree
            </h1>
          </Link>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/restaurants" 
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Restaurantes
            </Link>
            
            {isAuthenticated && (
              <Link 
                to="/orders" 
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                Mis Órdenes
              </Link>
            )}
          </nav>

          {/* Actions - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Carrito */}
            <button
              onClick={handleCartClick}
              className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
              title={itemCount > 0 ? 'Ver carrito' : 'Explorar restaurantes'}
            >
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gray-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <>
                {/* Usuario */}
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <User className="w-6 h-6" />
                  <span className="text-sm font-medium">
                    {profile?.full_name || user?.email?.split('@')[0] || 'Usuario'}
                  </span>
                </Link>

                {/* Cerrar sesión */}
                <button
                  onClick={handleSignOut}
                  className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/auth/login" 
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Iniciar Sesión
                </Link>
                <Link 
                  to="/auth/register" 
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:text-gray-900"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-4">
              {/* Carrito - Mobile */}
              <button
                onClick={() => {
                  handleCartClick()
                  setMobileMenuOpen(false)
                }}
                className="flex items-center justify-between text-gray-600 hover:text-gray-900"
              >
                <span>Carrito</span>
                {itemCount > 0 && (
                  <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {itemCount}
                  </span>
                )}
              </button>

              <Link 
                to="/restaurants" 
                className="text-gray-600 hover:text-gray-900"
                onClick={() => setMobileMenuOpen(false)}
              >
                Restaurantes
              </Link>
              
              {isAuthenticated && (
                <>
                  <Link 
                    to="/orders" 
                    className="text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Mis Órdenes
                  </Link>
                  <Link 
                    to="/profile" 
                    className="text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Mi Perfil
                  </Link>
                  <button
                    onClick={() => {
                      handleSignOut()
                      setMobileMenuOpen(false)
                    }}
                    className="text-left text-gray-600 hover:text-gray-900"
                  >
                    Cerrar Sesión
                  </button>
                </>
              )}

              {!isAuthenticated && (
                <>
                  <Link 
                    to="/auth/login" 
                    className="text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Iniciar Sesión
                  </Link>
                  <Link 
                    to="/auth/register" 
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 text-center"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header