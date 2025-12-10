// src/hooks/useCart.jsx
import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabase'
import { calculateTax, calculateTotal } from '../lib/utils'
import { useLoopDetector } from './useLoopDetector'
import { getStorageItem, setStorageItem, removeStorageItem } from '../lib/storage'
import { toast } from 'sonner'

const CartContext = createContext(undefined)

const CART_STORAGE_KEY = 'queuefree_cart'

export const CartProvider = ({ children }) => {
  const renderCount = useLoopDetector('CartProvider', 50)
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [restaurantId, setRestaurantId] = useState(null)
  const [restaurantName, setRestaurantName] = useState('')

  // Cargar carrito desde localStorage al montar
  useEffect(() => {
    const savedCart = getStorageItem(CART_STORAGE_KEY)
    
    if (savedCart) {
      setItems(savedCart.items || [])
      setRestaurantId(savedCart.restaurantId || null)
      setRestaurantName(savedCart.restaurantName || '')
    }
  }, [])

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    if (items.length > 0) {
      setStorageItem(CART_STORAGE_KEY, {
        items,
        restaurantId,
        restaurantName
      })
    } else {
      removeStorageItem(CART_STORAGE_KEY)
    }
  }, [items, restaurantId, restaurantName])

  // Calcular totales
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const tax = calculateTax(subtotal)
  const total = calculateTotal(subtotal)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  // Agregar item al carrito
  const addItem = (menuItem, restaurant) => {
    // Validar que el item sea del mismo restaurante
    if (restaurantId && restaurantId !== restaurant.id) {
      return {
        success: false,
        message: 'Solo puedes agregar items del mismo restaurante'
      }
    }

    // Buscar si el item ya existe en el carrito
    const existingItemIndex = items.findIndex(
      item => item.id === menuItem.id && 
              item.special_instructions === menuItem.special_instructions
    )

    if (existingItemIndex >= 0) {
      // Si existe, actualizar cantidad
      const newItems = [...items]
      newItems[existingItemIndex].quantity += menuItem.quantity
      setItems(newItems)
    } else {
      // Si no existe, agregar nuevo
      setItems([...items, menuItem])
    }

    // Guardar info del restaurante
    if (!restaurantId) {
      setRestaurantId(restaurant.id)
      setRestaurantName(restaurant.name)
    }

    return { success: true }
  }

  // Remover item del carrito
  const removeItem = (itemId) => {
    const newItems = items.filter(item => item.id !== itemId)
    setItems(newItems)

    // Si no quedan items, limpiar restaurante
    if (newItems.length === 0) {
      setRestaurantId(null)
      setRestaurantName('')
    }
  }

  // Actualizar cantidad de un item
  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeItem(itemId)
      return
    }

    if (newQuantity > 10) {
      toast.warning('Cantidad máxima: 10')
      return
    }

    const newItems = items.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    )
    setItems(newItems)
  }

  // Actualizar instrucciones especiales
  const updateInstructions = (itemId, instructions) => {
    const newItems = items.map(item =>
      item.id === itemId ? { ...item, special_instructions: instructions } : item
    )
    setItems(newItems)
  }

  // Limpiar carrito
  const clearCart = () => {
    setItems([])
    setRestaurantId(null)
    setRestaurantName('')
    removeStorageItem(CART_STORAGE_KEY)
  }

  // Checkout (crear orden y entrada en fila)
  // Checkout (crear orden y entrada en fila)
const checkout = async () => {
  if (!user) {
    return { 
      error: 'Usuario no autenticado',
      queueEntry: null,
      order: null
    }
  }

  if (items.length === 0) {
    return { 
      error: 'Carrito vacío',
      queueEntry: null,
      order: null
    }
  }

  try {
    // 1. Calcular la posición en la fila
    // Contar cuántas personas están esperando actualmente
    const { count: waitingCount, error: countError } = await supabase
      .from('queue_entries')
      .select('*', { count: 'exact', head: true })
      .eq('restaurant_id', restaurantId)
      .eq('status', 'waiting')

    if (countError) {
      console.error('Error contando fila:', countError)
      throw countError
    }

    // La nueva posición será el total de personas esperando + 1
    const newPosition = (waitingCount || 0) + 1

    console.log(`📊 Personas en fila: ${waitingCount}, Nueva posición: ${newPosition}`)

    // 2. Calcular tiempo de espera estimado
    const estimatedWait = await calculateWaitTime(restaurantId)

    // 3. Generar número de turno aleatorio
    const queueNumber = Math.floor(Math.random() * 1000) + 1

    // 4. Crear entrada en la fila
    const { data: queueEntry, error: queueError } = await supabase
      .from('queue_entries')
      .insert({
        user_id: user.id,
        restaurant_id: restaurantId,
        queue_number: queueNumber,
        status: 'waiting',
        estimated_wait_minutes: estimatedWait,
        position: newPosition  // ← AHORA SE CALCULA CORRECTAMENTE
      })
      .select()
      .single()

    if (queueError) throw queueError

    console.log('✅ Queue entry creado:', queueEntry)

    // 5. Generar número de orden y código de retiro
    const orderNumber = `QF-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
    const pickupCode = Math.floor(Math.random() * 1000000).toString().padStart(6, '0')

    // 6. Crear orden
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        restaurant_id: restaurantId,
        queue_entry_id: queueEntry.id,
        order_number: orderNumber,
        status: 'received',
        subtotal: subtotal,
        tax: tax,
        total: total,
        pickup_code: pickupCode
      })
      .select()
      .single()

    if (orderError) throw orderError

    console.log('✅ Order creado:', order)

    // 7. Crear items de la orden
    const orderItems = items.map(item => ({
      order_id: order.id,
      menu_item_id: item.id,
      menu_item_name: item.name,
      quantity: item.quantity,
      unit_price: item.price,
      subtotal: item.price * item.quantity,
      special_instructions: item.special_instructions
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) throw itemsError

    console.log('✅ Order items creados:', orderItems.length)

    // 8. Limpiar carrito
    clearCart()

    return {
      error: null,
      queueEntry,
      order
    }
  } catch (error) {
    console.error('❌ Checkout error:', error)
    return {
      error: error.message,
      queueEntry: null,
      order: null
    }
  }
}

  // Calcular tiempo de espera estimado
  const calculateWaitTime = async (restId) => {
    try {
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('average_prep_time')
        .eq('id', restId)
        .single()

      const { count } = await supabase
        .from('queue_entries')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restId)
        .eq('status', 'waiting')

      const avgPrepTime = restaurant?.average_prep_time || 10
      return (count || 0) * avgPrepTime
    } catch (error) {
      console.error('Error calculating wait time:', error)
      return 10
    }
  }

  const value = {
    items,
    restaurantId,
    restaurantName,
    subtotal,
    tax,
    total,
    itemCount,
    addItem,
    removeItem,
    updateQuantity,
    updateInstructions,
    clearCart,
    checkout
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}