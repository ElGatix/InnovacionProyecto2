// src/hooks/useOrders.js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

// Hook para obtener una orden específica con función de refresh
export const useOrder = (orderId) => {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Función para cargar/recargar la orden
  const fetchOrder = useCallback(async () => {
    if (!orderId || orderId === 'undefined' || orderId === 'null') {
      console.error('Invalid orderId:', orderId)
      setError(new Error('ID de orden inválido'))
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('📥 Fetching order with ID:', orderId)

      // Obtener orden con datos relacionados
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select(`
          *,
          restaurant:restaurants(*)
        `)
        .eq('id', orderId)
        .single()

      if (orderError) {
        console.error('Error fetching order:', orderError)
        throw orderError
      }

      console.log('✅ Order data fetched:', orderData)

      // Obtener items de la orden
      const { data: itemsData, error: itemsError } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId)

      if (itemsError) {
        console.error('Error fetching order items:', itemsError)
        throw itemsError
      }

      console.log('✅ Order items fetched:', itemsData)

      setOrder({
        ...orderData,
        items: itemsData || []
      })

      // Notificación cuando la orden está lista
      if (orderData.status === 'ready' && Notification.permission === 'granted') {
        new Notification('¡Tu orden está lista!', {
          body: `Orden ${orderData.order_number} - Código: ${orderData.pickup_code}`,
          icon: '/favicon.ico',
          tag: `order-${orderId}`,
          requireInteraction: true
        })
        
        // Vibración en móvil
        if ('vibrate' in navigator) {
          navigator.vibrate([200, 100, 200])
        }
      }

    } catch (err) {
      console.error('❌ Error fetching order:', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [orderId])

  // Cargar orden al montar o cuando cambie el ID
  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  // Función de refresh que se puede llamar externamente
  const refresh = useCallback(() => {
    console.log('🔄 Refrescando orden...')
    return fetchOrder()
  }, [fetchOrder])

  return {
    order,
    loading,
    error,
    refresh // ← NUEVA: función para refrescar manualmente
  }
}

// Hook para obtener todas las órdenes del usuario
export const useUserOrders = (limit = 20) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUserOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        console.log('No user found')
        setOrders([])
        setLoading(false)
        return
      }

      console.log('Fetching orders for user:', user.id)

      // Obtener órdenes
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          restaurant:restaurants(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (ordersError) {
        console.error('Error fetching orders:', ordersError)
        throw ordersError
      }

      console.log('Orders fetched:', ordersData?.length || 0)

      if (!ordersData || ordersData.length === 0) {
        setOrders([])
        setLoading(false)
        return
      }

      // Obtener items para cada orden
      const ordersWithItems = await Promise.all(
        ordersData.map(async (order) => {
          const { data: itemsData } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', order.id)

          return {
            ...order,
            items: itemsData || []
          }
        })
      )

      console.log('Orders with items:', ordersWithItems)
      setOrders(ordersWithItems)
    } catch (err) {
      console.error('Error fetching user orders:', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [limit])

  useEffect(() => {
    fetchUserOrders()
  }, [fetchUserOrders])

  const refresh = useCallback(() => {
    console.log('🔄 Refrescando órdenes...')
    return fetchUserOrders()
  }, [fetchUserOrders])

  return {
    orders,
    loading,
    error,
    refresh // ← NUEVA: función para refrescar manualmente
  }
}