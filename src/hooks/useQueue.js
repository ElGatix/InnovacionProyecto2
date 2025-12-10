// src/hooks/useQueue.js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// Hook para obtener una entrada de fila específica con actualizaciones en tiempo real
export const useQueue = (queueId) => {
  const [queueEntry, setQueueEntry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!queueId) {
      setLoading(false)
      return
    }

    let subscription = null

    const fetchQueueEntry = async () => {
      try {
        setLoading(true)
        setError(null)

        // Obtener entrada de fila con datos relacionados
        const { data, error: fetchError } = await supabase
          .from('queue_entries')
          .select(`
            *,
            restaurant:restaurants(*),
            order:orders(*)
          `)
          .eq('id', queueId)
          .single()

        if (fetchError) throw fetchError

        setQueueEntry(data)

        // Suscribirse a cambios en tiempo real
        subscription = supabase
          .channel(`queue_entry_${queueId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'queue_entries',
              filter: `id=eq.${queueId}`
            },
            (payload) => {
              console.log('Queue entry updated:', payload)
              
              if (payload.eventType === 'UPDATE') {
                setQueueEntry(prev => ({
                  ...prev,
                  ...payload.new
                }))

                // Notificación cuando la orden está lista
                if (payload.new.status === 'ready' && Notification.permission === 'granted') {
                  new Notification('¡Tu orden está lista!', {
                    body: 'Dirígete al mostrador para recoger tu pedido.',
                    icon: '/favicon.ico'
                  })
                }
              }
            }
          )
          .subscribe()

        // Solicitar permisos de notificación
        if (Notification.permission === 'default') {
          Notification.requestPermission()
        }

      } catch (err) {
        console.error('Error fetching queue entry:', err)
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    fetchQueueEntry()

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription)
      }
    }
  }, [queueId])

  return {
    queueEntry,
    loading,
    error
  }
}

// Hook para obtener todas las entradas de fila del usuario
export const useUserQueues = () => {
  const [queues, setQueues] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchUserQueues = async () => {
      try {
        setLoading(true)
        setError(null)

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
          setQueues([])
          setLoading(false)
          return
        }

        const { data, error: fetchError } = await supabase
          .from('queue_entries')
          .select(`
            *,
            restaurant:restaurants(*)
          `)
          .eq('user_id', user.id)
          .in('status', ['waiting', 'ready'])
          .order('joined_at', { ascending: false })

        if (fetchError) throw fetchError

        setQueues(data || [])
      } catch (err) {
        console.error('Error fetching user queues:', err)
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    fetchUserQueues()
  }, [])

  return {
    queues,
    loading,
    error
  }
}