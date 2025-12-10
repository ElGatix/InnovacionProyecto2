// src/lib/utils.js

/**
 * Formatear precio en quetzales
 */
export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
  }).format(price)
}

/**
 * Formatear fecha
 */
export const formatDate = (date, format = 'short') => {
  const d = new Date(date)
  
  if (format === 'short') {
    return new Intl.DateTimeFormat('es-GT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d)
  }
  
  if (format === 'long') {
    return new Intl.DateTimeFormat('es-GT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d)
  }
  
  if (format === 'time') {
    return new Intl.DateTimeFormat('es-GT', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
  }
  
  if (format === 'datetime') {
    return new Intl.DateTimeFormat('es-GT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
  }
  
  return d.toLocaleDateString('es-GT')
}

/**
 * Formatear tiempo relativo (hace X minutos)
 */
export const formatTimeAgo = (date) => {
  const now = new Date()
  const past = new Date(date)
  const diffInSeconds = Math.floor((now - past) / 1000)
  
  if (diffInSeconds < 60) {
    return 'Hace unos segundos'
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `Hace ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`
  }
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`
  }
  
  return formatDate(date, 'short')
}

/**
 * Formatear tiempo de espera
 */
export const formatWaitTime = (minutes) => {
  if (minutes < 1) return 'Menos de 1 minuto'
  if (minutes === 1) return '1 minuto'
  if (minutes < 60) return `${minutes} minutos`
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (remainingMinutes === 0) {
    return `${hours} hora${hours > 1 ? 's' : ''}`
  }
  
  return `${hours}h ${remainingMinutes}m`
}

/**
 * Obtener color según tiempo de espera
 */
export const getWaitTimeColor = (minutes) => {
  if (minutes <= 6) return 'text-green-600 bg-green-50'
  if (minutes <= 12) return 'text-yellow-600 bg-yellow-50'
  return 'text-red-600 bg-red-50'
}

/**
 * Obtener texto de estado de tiempo
 */
export const getWaitTimeStatus = (minutes) => {
  if (minutes <= 6) return 'Sin fila'
  if (minutes <= 12) return 'Tiempo normal'
  return 'Muy ocupado'
}

/**
 * Validar email
 */
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

/**
 * Validar teléfono guatemalteco
 */
export const isValidPhone = (phone) => {
  // Acepta formatos: 12345678, 1234-5678, +502 1234-5678, etc.
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '')
  return /^(502)?[2-9]\d{7}$/.test(cleaned)
}

/**
 * Formatear teléfono
 */
export const formatPhone = (phone) => {
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '')
  
  if (cleaned.length === 8) {
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`
  }
  
  if (cleaned.length === 11 && cleaned.startsWith('502')) {
    return `+502 ${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  }
  
  return phone
}

/**
 * Calcular impuesto (IVA 12%)
 */
export const calculateTax = (subtotal) => {
  return subtotal * 0.12
}

/**
 * Calcular total
 */
export const calculateTotal = (subtotal) => {
  return subtotal + calculateTax(subtotal)
}

/**
 * Generar colores aleatorios para avatares
 */
export const getAvatarColor = (name) => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ]
  
  const index = name.length % colors.length
  return colors[index]
}

/**
 * Obtener iniciales del nombre
 */
export const getInitials = (name) => {
  if (!name) return '??'
  
  const parts = name.trim().split(' ')
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase()
  }
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Truncar texto
 */
export const truncate = (text, length = 50) => {
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

/**
 * Clase CSS condicional
 */
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ')
}

/**
 * Validar contraseña fuerte
 */
export const isStrongPassword = (password) => {
  // Mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/
  return regex.test(password)
}

/**
 * Obtener mensaje de error amigable
 */
export const getErrorMessage = (error) => {
  if (!error) return 'Ha ocurrido un error desconocido'
  
  // Errores de Supabase Auth
  if (error.message?.includes('Invalid login credentials')) {
    return 'Email o contraseña incorrectos'
  }
  
  if (error.message?.includes('Email not confirmed')) {
    return 'Por favor verifica tu email antes de iniciar sesión'
  }
  
  if (error.message?.includes('User already registered')) {
    return 'Este email ya está registrado'
  }
  
  if (error.message?.includes('Password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres'
  }
  
  // Errores de red
  if (error.message?.includes('Failed to fetch')) {
    return 'Error de conexión. Verifica tu internet'
  }
  
  return error.message || 'Ha ocurrido un error'
}

/**
 * Scroll suave a un elemento
 */
export const scrollToElement = (elementId, offset = 0) => {
  const element = document.getElementById(elementId)
  if (element) {
    const top = element.offsetTop - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/**
 * Copiar al portapapeles
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.error('Error copying to clipboard:', error)
    return false
  }
}

/**
 * Generar ID único simple
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}