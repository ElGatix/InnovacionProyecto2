// src/hooks/useLoopDetector.js
import { useEffect, useRef } from 'react'

export const useLoopDetector = (componentName, maxRenders = 50) => {
  const renderCount = useRef(0)
  const resetTimer = useRef(null)

  useEffect(() => {
    // Incrementar contador de renders
    renderCount.current += 1

    // Detectar posible loop
    if (renderCount.current > maxRenders) {
      console.error(`🔄 LOOP DETECTADO en ${componentName}!`)
      console.error(`Renders: ${renderCount.current}`)
      
      // Limpiar storage
      try {
        localStorage.clear()
        sessionStorage.clear()
        console.log('🧹 Storage limpiado automáticamente')
      } catch (e) {
        console.error('Error limpiando storage:', e)
      }

      // Mostrar alerta
      alert(
        `Se detectó un loop infinito en ${componentName}.\n\n` +
        `La página se recargará automáticamente.\n\n` +
        `Renders: ${renderCount.current}`
      )

      // Recargar página
      window.location.href = '/'
      return
    }

    // Resetear contador después de 2 segundos de inactividad
    if (resetTimer.current) {
      clearTimeout(resetTimer.current)
    }

    resetTimer.current = setTimeout(() => {
      renderCount.current = 0
    }, 2000)

    return () => {
      if (resetTimer.current) {
        clearTimeout(resetTimer.current)
      }
    }
  })

  return renderCount.current
}