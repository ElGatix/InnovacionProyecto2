// src/components/shared/ErrorBoundary.jsx
import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('💥 Error capturado por ErrorBoundary:', error, errorInfo)
    this.setState({
      error,
      errorInfo
    })
    
    // Limpiar storage automáticamente en caso de error crítico
    if (error.message?.includes('Maximum update depth') || 
        error.message?.includes('infinite loop')) {
      console.log('🧹 Limpiando storage por loop detectado...')
      try {
        localStorage.removeItem('queuefree_cart')
        sessionStorage.clear()
      } catch (e) {
        console.error('Error limpiando storage:', e)
      }
    }
  }

  handleReset = () => {
    // Limpiar todo y recargar
    try {
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/'
    } catch (e) {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-100 p-4 rounded-full">
                <AlertTriangle className="w-12 h-12 text-red-600" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
              Algo salió mal
            </h1>
            
            <p className="text-gray-600 text-center mb-6">
              La aplicación encontró un error inesperado. Vamos a reiniciar.
            </p>

            {process.env.NODE_ENV === 'development' && (
              <details className="mb-6 text-xs bg-gray-50 p-4 rounded">
                <summary className="cursor-pointer font-semibold text-gray-700 mb-2">
                  Detalles del error (solo desarrollo)
                </summary>
                <pre className="overflow-auto text-red-600 whitespace-pre-wrap">
                  {this.state.error?.toString()}
                </pre>
              </details>
            )}

            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center space-x-2 bg-gray-700 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Reiniciar Aplicación</span>
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Esto limpiará tu sesión y datos temporales
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary    