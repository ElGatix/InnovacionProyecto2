// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

// Obtener variables de entorno
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validar que las variables existan
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file.'
  )
}

// Crear cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'queuefree-auth',
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// =====================================================
// FUNCIONES DE AUTENTICACIÓN
// =====================================================

/**
 * Registrar nuevo usuario
 */
export const signUp = async ({ email, password, fullName, phone }) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) throw error

    // Actualizar perfil de usuario
    if (data.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .update({
          full_name: fullName,
          phone: phone,
        })
        .eq('id', data.user.id)

      if (profileError) console.error('Error updating profile:', profileError)
    }

    return { data, error: null }
  } catch (error) {
    console.error('Sign up error:', error)
    return { data: null, error }
  }
}

/**
 * Iniciar sesión
 */
export const signIn = async ({ email, password }) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    return { data, error: null }
  } catch (error) {
    console.error('Sign in error:', error)
    return { data: null, error }
  }
}

/**
 * Cerrar sesión
 */
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { error: null }
  } catch (error) {
    console.error('Sign out error:', error)
    return { error }
  }
}

/**
 * Obtener sesión actual
 */
export const getSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return { session: data.session, error: null }
  } catch (error) {
    console.error('Get session error:', error)
    return { session: null, error }
  }
}

/**
 * Obtener usuario actual
 */
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return { user, error: null }
  } catch (error) {
    console.error('Get user error:', error)
    return { user: null, error }
  }
}

/**
 * Recuperar contraseña
 */
export const resetPassword = async (email) => {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Reset password error:', error)
    return { data: null, error }
  }
}

/**
 * Actualizar contraseña
 */
export const updatePassword = async (newPassword) => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Update password error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES DE PERFIL DE USUARIO
// =====================================================

/**
 * Obtener perfil de usuario
 */
export const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get user profile error:', error)
    return { data: null, error }
  }
}

/**
 * Actualizar perfil de usuario
 */
export const updateUserProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Update user profile error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES DE RESTAURANTES
// =====================================================

/**
 * Obtener todos los restaurantes activos
 */
export const getRestaurants = async (filters = {}) => {
  try {
    let query = supabase
      .from('restaurants')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })

    // Aplicar filtros
    if (filters.category) {
      query = query.eq('category', filters.category)
    }

    if (filters.search) {
      query = query.ilike('name', `%${filters.search}%`)
    }

    const { data, error } = await query

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get restaurants error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener un restaurante por ID
 */
export const getRestaurantById = async (restaurantId) => {
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get restaurant error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener menú de un restaurante
 */
export const getRestaurantMenu = async (restaurantId, filters = {}) => {
  try {
    let query = supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .order('category', { ascending: true })
      .order('name', { ascending: true })

    if (filters.category) {
      query = query.eq('category', filters.category)
    }

    const { data, error } = await query

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get restaurant menu error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES DE FILA VIRTUAL
// =====================================================

/**
 * Unirse a la fila de un restaurante
 */
export const joinQueue = async (restaurantId, userId) => {
  try {
    // Obtener siguiente número de turno
    const { data: queueNumber, error: numberError } = await supabase
      .rpc('get_next_queue_number', { rest_id: restaurantId })

    if (numberError) throw numberError

    // Calcular tiempo de espera
    const { data: waitTime, error: waitError } = await supabase
      .rpc('calculate_wait_time', { rest_id: restaurantId })

    if (waitError) throw waitError

    // Crear entrada en la fila
    const { data, error } = await supabase
      .from('queue_entries')
      .insert({
        user_id: userId,
        restaurant_id: restaurantId,
        queue_number: queueNumber,
        estimated_wait_minutes: waitTime,
        position: queueNumber,
      })
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Join queue error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener estado de la fila
 */
export const getQueueEntry = async (queueId) => {
  try {
    const { data, error } = await supabase
      .from('queue_entries')
      .select(`
        *,
        restaurant:restaurants(*)
      `)
      .eq('id', queueId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get queue entry error:', error)
    return { data: null, error }
  }
}

/**
 * Cancelar entrada en fila
 */
export const cancelQueueEntry = async (queueId, reason = null) => {
  try {
    const { data, error } = await supabase
      .from('queue_entries')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancellation_reason: reason,
      })
      .eq('id', queueId)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Cancel queue entry error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener filas activas del usuario
 */
export const getUserActiveQueues = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('queue_entries')
      .select(`
        *,
        restaurant:restaurants(*)
      `)
      .eq('user_id', userId)
      .in('status', ['waiting', 'ready'])
      .order('joined_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get user active queues error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES DE ÓRDENES
// =====================================================

/**
 * Crear nueva orden
 */
export const createOrder = async (orderData) => {
  try {
    // Generar número de orden y código de retiro
    const { data: orderNumber, error: numberError } = await supabase
      .rpc('generate_order_number')

    if (numberError) throw numberError

    const { data: pickupCode, error: codeError } = await supabase
      .rpc('generate_pickup_code')

    if (codeError) throw codeError

    // Crear la orden
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        ...orderData,
        order_number: orderNumber,
        pickup_code: pickupCode,
      })
      .select()
      .single()

    if (orderError) throw orderError

    return { data: order, error: null }
  } catch (error) {
    console.error('Create order error:', error)
    return { data: null, error }
  }
}

/**
 * Crear items de orden
 */
export const createOrderItems = async (orderId, items) => {
  try {
    const orderItems = items.map(item => ({
      order_id: orderId,
      menu_item_id: item.id,
      menu_item_name: item.name,
      quantity: item.quantity,
      unit_price: item.price,
      subtotal: item.price * item.quantity,
      special_instructions: item.instructions || null,
    }))

    const { data, error } = await supabase
      .from('order_items')
      .insert(orderItems)
      .select()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Create order items error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener orden por ID
 */
export const getOrderById = async (orderId) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        restaurant:restaurants(*),
        queue_entry:queue_entries(*),
        items:order_items(*)
      `)
      .eq('id', orderId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get order error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener órdenes del usuario
 */
export const getUserOrders = async (userId, limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        restaurant:restaurants(name, logo_url),
        items:order_items(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get user orders error:', error)
    return { data: null, error }
  }
}

/**
 * Cancelar orden
 */
export const cancelOrder = async (orderId) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Cancel order error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES DE REALTIME (SUSCRIPCIONES)
// =====================================================

/**
 * Suscribirse a cambios en la fila
 */
export const subscribeToQueueChanges = (queueId, callback) => {
  const channel = supabase
    .channel(`queue:${queueId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'queue_entries',
        filter: `id=eq.${queueId}`,
      },
      (payload) => {
        callback(payload.new)
      }
    )
    .subscribe()

  return channel
}

/**
 * Suscribirse a cambios en la orden
 */
export const subscribeToOrderChanges = (orderId, callback) => {
  const channel = supabase
    .channel(`order:${orderId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: `id=eq.${orderId}`,
      },
      (payload) => {
        callback(payload.new)
      }
    )
    .subscribe()

  return channel
}

/**
 * Desuscribirse de un canal
 */
export const unsubscribe = (channel) => {
  if (channel) {
    supabase.removeChannel(channel)
  }
}

// =====================================================
// FUNCIONES DE REVIEWS
// =====================================================

/**
 * Crear review
 */
export const createReview = async (reviewData) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert(reviewData)
      .select()
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Create review error:', error)
    return { data: null, error }
  }
}

/**
 * Obtener reviews de un restaurante
 */
export const getRestaurantReviews = async (restaurantId, limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        user:user_profiles(full_name, avatar_url)
      `)
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get restaurant reviews error:', error)
    return { data: null, error }
  }
}

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

/**
 * Verificar si el usuario es staff de un restaurante
 */
export const isRestaurantStaff = async (userId, restaurantId) => {
  try {
    const { data, error } = await supabase
      .from('restaurant_staff')
      .select('role')
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return { isStaff: false, role: null, error: null }
      }
      throw error
    }

    return { isStaff: true, role: data.role, error: null }
  } catch (error) {
    console.error('Check restaurant staff error:', error)
    return { isStaff: false, role: null, error }
  }
}

/**
 * Obtener estadísticas de restaurante (para staff)
 */
export const getRestaurantStats = async (restaurantId) => {
  try {
    const { data, error } = await supabase
      .from('restaurant_stats')
      .select('*')
      .eq('id', restaurantId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Get restaurant stats error:', error)
    return { data: null, error }
  }
}

export default supabase