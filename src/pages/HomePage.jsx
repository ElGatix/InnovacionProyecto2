// src/pages/HomePage.jsx
import { Link } from 'react-router-dom'
import { Clock, Smartphone, CheckCircle } from 'lucide-react'

const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-gray-100 to-gray-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-700 mb-6">
              Di adiós a las filas
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Ordena tu comida favorita, haz fila virtual y recibe notificaciones 
              cuando tu orden esté lista. ¡Así de simple!
            </p>
            <Link 
              to="/restaurants" 
              className="inline-block bg-gray-700 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Explorar Restaurantes
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-700 text-center mb-12">
            ¿Cómo funciona?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-10 h-10 text-gray-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                1. Ordena desde tu móvil
              </h3>
              <p className="text-gray-500">
                Explora el menú y selecciona tus platillos favoritos desde la app
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-gray-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                2. Haz fila virtual
              </h3>
              <p className="text-gray-500">
                Ve tu posición en tiempo real y aprovecha el tiempo como quieras
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-gray-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                3. Recoge tu orden
              </h3>
              <p className="text-gray-500">
                Recibe una notificación cuando esté lista y recógela sin esperas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            ¿Listo para comenzar?
          </h2>
          <p className="text-gray-300 mb-8">
            Únete a miles de usuarios que ya disfrutan de comida sin filas
          </p>
          <Link 
            to="/auth/register" 
            className="inline-block bg-white text-gray-700 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Crear Cuenta Gratis
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage