// src/pages/OrderPage.jsx
import { useLoopDetector } from '../hooks/useLoopDetector'
import QueueVisualization from '../components/queue/QueueVisualization'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useOrder } from '../hooks/useOrders'
import { useAuth } from '../hooks/useAuth'
import OrderStatus from '../components/order/OrderStatus'
import OrderItems from '../components/order/OrderItems'
import PickupCode from '../components/order/PickupCode'
import LoadingScreen from '../components/shared/LoadingScreen'
import EmptyState from '../components/shared/EmptyState'
import { ArrowLeft, AlertCircle, Store, Users, Clock, FastForward, Play, Pause, RefreshCw } from 'lucide-react'
import { formatDate } from '../lib/utils'
import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { toast } from 'sonner'

const OrderPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { order, loading, error, refresh } = useOrder(id) // ← AGREGADO refresh
  const [queueEntry, setQueueEntry] = useState(null)
  const [loadingQueue, setLoadingQueue] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [totalInQueue, setTotalInQueue] = useState(0)
  
  
  // Estados para modo automático
  const [autoAdvance, setAutoAdvance] = useState(false)
  const [autoAdvanceInterval, setAutoAdvanceInterval] = useState(10)
  const [countdown, setCountdown] = useState(0)
  const timerRef = useRef(null)
  const countdownRef = useRef(null)


   const renderCount = useLoopDetector('OrderPage', 50) // ← AGREGAR
    if (process.env.NODE_ENV === 'development' && renderCount % 10 === 0) {
    console.log(`📊 OrderPage renders: ${renderCount}`)
  }

  // Función para cargar información de la fila
  const fetchQueueEntry = async () => {
    if (!order || !order.queue_entry_id) return

    try {
      setLoadingQueue(true)

      const { data, error: queueError } = await supabase
        .from('queue_entries')
        .select('*')
        .eq('id', order.queue_entry_id)
        .single()

      if (queueError) throw queueError

      console.log('✅ Queue entry fetched:', data)
      setQueueEntry(data)
    } catch (err) {
      console.error('Error fetching queue entry:', err)
    } finally {
      setLoadingQueue(false)
    }
  }

  const fetchTotalInQueue = async () => {
  if (!queueEntry) return

  try {
    const { count, error } = await supabase
      .from('queue_entries')
      .select('*', { count: 'exact', head: true })
      .eq('restaurant_id', queueEntry.restaurant_id)
      .eq('status', 'waiting')

    if (error) throw error

    setTotalInQueue(count || 0)
    console.log('📊 Total en fila:', count)
  } catch (err) {
    console.error('Error getting total in queue:', err)
  }
}

useEffect(() => {
  if (queueEntry && queueEntry.status === 'waiting') {
    fetchTotalInQueue()
  }
}, [queueEntry?.id, queueEntry?.status])

  // Cargar queue entry cuando cambie order.queue_entry_id
  useEffect(() => {
    fetchQueueEntry()
  }, [order?.queue_entry_id])

  // Limpiar timers al montar el componente
  useEffect(() => {
    setAutoAdvance(false)
    setCountdown(0)
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
        countdownRef.current = null
      }
    }
  }, [])

  // Modo automático
  useEffect(() => {
    if (!order || order.status === 'completed' || order.status === 'cancelled') {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
        countdownRef.current = null
      }
      setAutoAdvance(false)
      setCountdown(0)
      return
    }

    if (!autoAdvance) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
        countdownRef.current = null
      }
      setCountdown(0)
      return
    }

    setCountdown(autoAdvanceInterval)

    timerRef.current = setInterval(() => {
      console.log('🤖 Auto-avance activado')
      advanceOrderStatus()
      
      if (queueEntry && queueEntry.status === 'waiting' && queueEntry.position > 1) {
        setTimeout(() => {
          simulateQueueProgress()
        }, 2000)
      }
    }, autoAdvanceInterval * 1000)

    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return autoAdvanceInterval
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
        countdownRef.current = null
      }
    }
  }, [autoAdvance, autoAdvanceInterval, order?.status, queueEntry?.status, queueEntry?.position])

  // Avanzar estado de la orden
  const advanceOrderStatus = async () => {
    if (!order || updating) return

    const statusFlow = {
      'received': 'preparing',
      'preparing': 'ready',
      'ready': 'completed'
    }

    const nextStatus = statusFlow[order.status]
    
    if (!nextStatus) {
      console.log('⚠️ No hay siguiente estado, deteniendo auto-avance')
      setAutoAdvance(false)
      toast.info('La orden ya está en estado final')
      return
    }

    setUpdating(true)
    console.log(`🔄 Actualizando estado de ${order.status} a ${nextStatus}`)

    try {
      // Actualizar orden
      const { data: updatedOrder, error: orderError } = await supabase
        .from('orders')
        .update({ 
          status: nextStatus,
          ready_at: nextStatus === 'ready' ? new Date().toISOString() : null,
          completed_at: nextStatus === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', order.id)
        .select()
        .single()

      if (orderError) {
        console.error('❌ Error al actualizar orden:', orderError)
        throw orderError
      }

      console.log('✅ Orden actualizada en BD:', updatedOrder)

      // Si la orden está lista, actualizar también la fila
      if (nextStatus === 'ready' && queueEntry) {
        const { error: queueError } = await supabase
          .from('queue_entries')
          .update({ 
            status: 'ready',
            ready_at: new Date().toISOString()
          })
          .eq('id', queueEntry.id)

        if (queueError) {
          console.error('❌ Error al actualizar fila:', queueError)
        } else {
          console.log('✅ Fila actualizada a ready')
        }
      }

      // Si la orden está completada, actualizar también la fila
      if (nextStatus === 'completed' && queueEntry) {
        const { error: queueError } = await supabase
          .from('queue_entries')
          .update({ 
            status: 'completed',
            completed_at: new Date().toISOString()
          })
          .eq('id', queueEntry.id)

        if (queueError) {
          console.error('❌ Error al actualizar fila:', queueError)
        } else {
          console.log('✅ Fila actualizada a completed')
        }
        
        console.log('🛑 Orden completada, deteniendo auto-avance')
        setAutoAdvance(false)
      }

      // ========== REFRESCAR DATOS ==========
      console.log('🔄 Refrescando orden y fila...')
      await refresh() // Actualizar orden
      await fetchQueueEntry() // Actualizar fila
      console.log('✅ Datos refrescados')

      toast.success(`Estado actualizado: ${nextStatus}`)
    } catch (err) {
      console.error('❌ Error inesperado al actualizar:', err)
      toast.error('Error al actualizar el estado')
      setAutoAdvance(false)
    } finally {
      setUpdating(false)
    }
  }

  // Simular progreso en la fila
  const simulateQueueProgress = async () => {
    if (!queueEntry || queueEntry.position <= 1 || updating) {
      console.log('⚠️ No se puede avanzar en la fila')
      return
    }

    setUpdating(true)
    console.log(`🔄 Avanzando en fila de posición ${queueEntry.position}`)

    try {
      const newPosition = Math.max(1, queueEntry.position - 1)
      const newWaitTime = Math.max(5, queueEntry.estimated_wait_minutes - 5)

      const { data, error } = await supabase
        .from('queue_entries')
        .update({ 
          position: newPosition,
          estimated_wait_minutes: newWaitTime
        })
        .eq('id', queueEntry.id)
        .select()
        .single()

      if (error) {
        console.error('❌ Error al actualizar posición:', error)
        throw error
      }

      console.log('✅ Posición actualizada en BD:', data)
      
      // ========== REFRESCAR FILA ==========
      await fetchQueueEntry()
      console.log('✅ Fila refrescada')
      
      toast.success(`Avanzaste en la fila: Posición ${newPosition}`)
    } catch (err) {
      console.error('❌ Error inesperado:', err)
      toast.error('Error al actualizar la posición')
    } finally {
      setUpdating(false)
    }
  }

  if (!isAuthenticated) {
    navigate('/auth/login')
    return null
  }

  if (loading) {
    return <LoadingScreen message="Cargando orden..." />
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Error al cargar la orden"
          description="No pudimos cargar la información de tu orden."
          action={
            <button
              onClick={() => navigate('/orders')}
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Volver a Mis Órdenes
            </button>
          }
        />
      </div>
    )
  }

  const { restaurant, items } = order

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate('/orders')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver a Mis Órdenes</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-700 mb-2">
                Orden {order.order_number}
              </h1>
              <p className="text-gray-500">
                {formatDate(order.created_at)}
              </p>
            </div>

            {/* Status Badge + Actions */}
            <div className="mt-4 md:mt-0 flex items-center space-x-3">
              <span
                className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                  order.status === 'ready'
                    ? 'bg-green-100 text-green-700'
                    : order.status === 'preparing'
                    ? 'bg-blue-100 text-blue-700'
                    : order.status === 'completed'
                    ? 'bg-gray-100 text-gray-700'
                    : order.status === 'cancelled'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {order.status === 'received' && 'Recibida'}
                {order.status === 'preparing' && 'Preparando'}
                {order.status === 'ready' && 'Lista'}
                {order.status === 'completed' && 'Completada'}
                {order.status === 'cancelled' && 'Cancelada'}
              </span>

              {/* Botón de refresh manual */}
              <button
                onClick={refresh}
                disabled={loading}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refrescar datos"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>

              {/* Botón de avance manual */}
              {order.status !== 'completed' && order.status !== 'cancelled' && !autoAdvance && (
                <button
                  onClick={advanceOrderStatus}
                  disabled={updating}
                  className="flex items-center space-x-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium disabled:opacity-50"
                  title="Avanzar al siguiente estado (modo demo)"
                >
                  <FastForward className="w-4 h-4" />
                  <span className="hidden md:inline">Avanzar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* 🎮 PANEL DE SIMULACIÓN CON MODO AUTOMÁTICO */}
            {process.env.NODE_ENV === 'development' && order.status !== 'completed' && order.status !== 'cancelled' && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-300 rounded-lg p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-purple-900 flex items-center">
                    <FastForward className="w-5 h-5 mr-2" />
                    Panel de Simulación
                  </h3>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full font-semibold">
                    MODO DEMO
                  </span>
                </div>

                {/* Controles de Auto-Avance */}
                <div className="space-y-4">
                  {/* Toggle Auto-Avance */}
                  <div className="flex items-center justify-between p-4 bg-white rounded-lg border-2 border-purple-200">
                    <div className="flex items-center space-x-3">
                      {autoAdvance ? (
                        <Pause className="w-5 h-5 text-green-600" />
                      ) : (
                        <Play className="w-5 h-5 text-purple-600" />
                      )}
                      <div>
                        <p className="font-semibold text-gray-700">
                          {autoAdvance ? '🟢 Auto-Avance Activo' : 'Auto-Avance'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {autoAdvance 
                            ? `Próximo cambio en ${countdown}s` 
                            : 'Activa para simular progreso automático'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setAutoAdvance(!autoAdvance)}
                      disabled={updating}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        autoAdvance
                          ? 'bg-red-500 hover:bg-red-600 text-white'
                          : 'bg-green-500 hover:bg-green-600 text-white'
                      } disabled:opacity-50`}
                    >
                      {autoAdvance ? 'Detener' : 'Iniciar'}
                    </button>
                  </div>

                  {/* Configuración de Intervalo */}
                  {!autoAdvance && (
                    <div className="p-4 bg-white rounded-lg border-2 border-purple-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Intervalo de Avance: <span className="text-purple-600 font-bold">{autoAdvanceInterval}s</span>
                      </label>
                      <input
                        type="range"
                        min="5"
                        max="60"
                        step="5"
                        value={autoAdvanceInterval}
                        onChange={(e) => setAutoAdvanceInterval(Number(e.target.value))}
                        className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>5s (Rápido)</span>
                        <span>30s (Normal)</span>
                        <span>60s (Lento)</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Barra de Progreso del Countdown */}
                  {autoAdvance && (
                    <div className="p-4 bg-white rounded-lg border-2 border-purple-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          Progreso
                        </span>
                        <span className="text-sm font-bold text-purple-600">
                          {countdown}s
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-indigo-500 h-3 rounded-full transition-all duration-1000 ease-linear"
                          style={{
                            width: `${((autoAdvanceInterval - countdown) / autoAdvanceInterval) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Botones Manuales */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={advanceOrderStatus}
                      disabled={updating || autoAdvance}
                      className="flex-1 min-w-[150px] px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      ⏭️ Avanzar Estado
                    </button>
                    
                    {queueEntry && queueEntry.status === 'waiting' && (
                      <button
                        onClick={simulateQueueProgress}
                        disabled={updating || queueEntry.position <= 1 || autoAdvance}
                        className="flex-1 min-w-[150px] px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        🔼 Avanzar en Fila
                      </button>
                    )}
                  </div>

                  {/* Estado */}
                  {updating && (
                    <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 font-medium">
                        ⏳ Actualizando...
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Queue Status */}
            {queueEntry && queueEntry.status !== 'completed' && (
              <>
                {/* ========== VISUALIZACIÓN GRÁFICA DE LA FILA (NUEVO) ========== */}
                {queueEntry.status === 'waiting' && queueEntry.position && (
                  <QueueVisualization
                    position={queueEntry.position}
                    totalInQueue={queueEntry.position + 5}
                    restaurantName={restaurant?.name || 'Restaurante'}
                  />
                )}
                
                {/* ========== TARJETA DE ESTADO ORIGINAL ========== */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-6 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-700 flex items-center space-x-2">
                      <Users className="w-6 h-6 text-blue-600" />
                      <span>Estado en Fila Virtual</span>
                    </h3>
                    {queueEntry.status === 'ready' && (
                      <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
                        ¡LISTO!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {/* Queue Number */}
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-xs text-gray-500 mb-1">Número de Turno</p>
                      <p className="text-3xl font-bold text-blue-600">
                        #{queueEntry.queue_number}
                      </p>
                    </div>

                    {/* Position in Queue */}
                    {queueEntry.status === 'waiting' && queueEntry.position && (
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-gray-500 mb-1">Tu Posición</p>
                        <div className="flex items-baseline space-x-1">
                          <p className="text-3xl font-bold text-orange-600">
                            {queueEntry.position}
                          </p>
                          <Users className="w-5 h-5 text-orange-600" />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {queueEntry.position === 1 ? '¡Eres el siguiente!' : 'en la fila'}
                        </p>
                      </div>
                    )}

                    {/* Estimated Wait Time */}
                    {queueEntry.status === 'waiting' && queueEntry.estimated_wait_minutes && (
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-gray-500 mb-1">Tiempo Estimado</p>
                        <div className="flex items-baseline space-x-1">
                          <p className="text-2xl font-bold text-purple-600">
                            {queueEntry.estimated_wait_minutes}
                          </p>
                          <p className="text-sm text-purple-600">min</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          aprox.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Status Messages */}
                  {queueEntry.status === 'waiting' && (
                    <div className="mt-4 p-3 bg-blue-100 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800 text-center">
                        <Clock className="w-4 h-4 inline mr-1" />
                        Tu orden está siendo preparada. Te notificaremos cuando esté lista.
                      </p>
                    </div>
                  )}

                  {queueEntry.status === 'ready' && (
                    <div className="mt-4 p-4 bg-green-100 border-2 border-green-500 rounded-lg">
                      <p className="text-center font-bold text-green-800 text-lg">
                         ¡Tu orden está lista para recoger!
                      </p>
                      <p className="text-center text-sm text-green-700 mt-2">
                        Dirígete al mostrador con tu código de retiro
                      </p>
                    </div>
                  )}

                  {/* Link to Full Queue Page */}
                  <div className="mt-4">
                    <Link
                      to={`/queue/${queueEntry.id}`}
                      className="block text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Ver detalles completos de la fila →
                    </Link>
                  </div>
                </div>
              </>
            )}

            {/* Order Status */}
            <OrderStatus order={order} />

            {/* Order Items */}
            <OrderItems
              items={items}
              subtotal={order.subtotal}
              tax={order.tax}
              total={order.total}
            />

            {/* Restaurant Info */}
            {restaurant && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-700 mb-4">
                  Información del Restaurante
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Store className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-semibold text-gray-700">
                        {restaurant.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {restaurant.category}
                      </p>
                    </div>
                  </div>
                  {restaurant.description && (
                    <p className="text-sm text-gray-600 pl-8">
                      {restaurant.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Special Instructions */}
            {order.special_instructions && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-700 mb-2">
                  Instrucciones Especiales
                </h3>
                <p className="text-gray-600">{order.special_instructions}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pickup Code */}
            {order.pickup_code && (
              <PickupCode
                code={order.pickup_code}
                orderNumber={order.order_number}
              />
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-semibold text-gray-700 mb-4">
                Acciones Rápidas
              </h3>
              <div className="space-y-3">
                {order.queue_entry_id && (
                  <Link
                    to={`/queue/${order.queue_entry_id}`}
                    className="block w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center"
                  >
                    Ver Estado en Fila Completo
                  </Link>
                )}
                <Link
                  to={`/restaurant/${restaurant?.id}`}
                  className="block w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center"
                >
                  Ver Menú del Restaurante
                </Link>
                <Link
                  to="/orders"
                  className="block w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center"
                >
                  Ver Todas Mis Órdenes
                </Link>
              </div>
            </div>

            {/* Help */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-2">
                ¿Necesitas Ayuda?
              </h3>
              <p className="text-sm text-blue-800 mb-4">
                Si tienes algún problema con tu orden, contacta directamente al restaurante.
              </p>
              <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                Contactar Soporte
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderPage