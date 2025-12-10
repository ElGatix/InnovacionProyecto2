// src/lib/storage.js

const STORAGE_VERSION_KEY = 'queuefree_version'
const CURRENT_VERSION = '1.0.0'

/**
 * Verifica la versión del storage y limpia si es necesario
 */
export const initializeStorage = () => {
  try {
    const storedVersion = localStorage.getItem(STORAGE_VERSION_KEY)
    
    if (storedVersion !== CURRENT_VERSION) {
      console.log('🔄 Storage version mismatch. Cleaning up...')
      
      // Limpiar todo excepto la versión
      const keysToKeep = [STORAGE_VERSION_KEY]
      const allKeys = Object.keys(localStorage)
      
      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key)
        }
      })
      
      // También limpiar sessionStorage
      sessionStorage.clear()
      
      // Actualizar versión
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION)
      
      console.log('✅ Storage cleaned successfully')
      
      return true // Indica que se limpió
    }
    
    return false // No se necesitó limpiar
  } catch (error) {
    console.error('Error initializing storage:', error)
    // Si hay error, limpiar todo por seguridad
    try {
      localStorage.clear()
      sessionStorage.clear()
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION)
    } catch (e) {
      console.error('Failed to clear storage:', e)
    }
    return true
  }
}

/**
 * Limpiar storage manualmente
 */
export const clearStorage = () => {
  try {
    localStorage.clear()
    sessionStorage.clear()
    localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION)
    console.log('✅ Storage cleared manually')
  } catch (error) {
    console.error('Error clearing storage:', error)
  }
}

/**
 * Obtener item de localStorage de forma segura
 */
export const getStorageItem = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error(`Error reading storage key "${key}":`, error)
    return defaultValue
  }
}

/**
 * Guardar item en localStorage de forma segura
 */
export const setStorageItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Error writing storage key "${key}":`, error)
    return false
  }
}

/**
 * Remover item de localStorage de forma segura
 */
export const removeStorageItem = (key) => {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`Error removing storage key "${key}":`, error)
    return false
  }
}