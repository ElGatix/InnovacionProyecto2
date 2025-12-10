// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './hooks/useAuth.jsx'
import { CartProvider } from './hooks/useCart.jsx'
import { Toaster } from 'sonner'
import { initializeStorage } from './lib/storage'
import ErrorBoundary from './components/shared/ErrorBoundary' // ← NUEVO

// Inicializar storage
const storageWasCleared = initializeStorage()

if (storageWasCleared) {
  console.log('🔄 Storage was reset. You may need to log in again.')
}

// Limpiar timers residuales
if (typeof window !== 'undefined') {
  const highestId = setInterval(() => {}, 0)
  for (let i = 0; i < highestId; i++) {
    clearInterval(i)
  }
  console.log('🧹 Timers limpiados al iniciar la app')
}

// ========== AGREGAR DETECTOR DE LOOPS GLOBAL ==========
let renderCount = 0
let lastRenderTime = Date.now()

const checkGlobalLoops = () => {
  renderCount++
  const now = Date.now()
  
  // Si hay más de 100 renders en menos de 1 segundo = loop
  if (renderCount > 100 && (now - lastRenderTime) < 1000) {
    console.error('🔄 LOOP GLOBAL DETECTADO!')
    console.error(`Renders: ${renderCount} en ${now - lastRenderTime}ms`)
    
    // Limpiar y recargar
    try {
      localStorage.clear()
      sessionStorage.clear()
    } catch (e) {}
    
    alert('Se detectó un loop infinito. La página se recargará.')
    window.location.href = '/'
  }
  
  // Resetear cada segundo
  if (now - lastRenderTime > 1000) {
    renderCount = 0
    lastRenderTime = now
  }
}

// Hook global
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    // Limpiar timers al salir
    const highestId = setInterval(() => {}, 0)
    for (let i = 0; i < highestId; i++) {
      clearInterval(i)
    }
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary> {/* ← NUEVO */}
      <AuthProvider>
        <CartProvider>
          <App />
          <Toaster 
            position="top-right"
            richColors
            closeButton
            duration={3000}
          />
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary> {/* ← NUEVO */}
  </React.StrictMode>,
)