// src/hooks/useRestaurants.js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// Hook para obtener lista de restaurantes con filtros
export const useRestaurants = (filters = {}) => {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRestaurants = async () => {
    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true)
        .order('name')

      // Aplicar filtro de búsqueda
      if (filters.search) {
        query = query.or(
          `name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
        )
      }

      // Aplicar filtro de categoría
      if (filters.category) {
        query = query.eq('category', filters.category)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      setRestaurants(data || [])
    } catch (err) {
      console.error('Error fetching restaurants:', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRestaurants()
  }, [filters.search, filters.category])

  return {
    restaurants,
    loading,
    error,
    refresh: fetchRestaurants
  }
}

// Hook para obtener un restaurante específico con su menú
export const useRestaurant = (restaurantId) => {
  const [restaurant, setRestaurant] = useState(null)
  const [menu, setMenu] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRestaurant = async () => {
    try {
      setLoading(true)
      setError(null)

      // Obtener restaurante
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', restaurantId)
        .single()

      if (restaurantError) throw restaurantError

      setRestaurant(restaurantData)

      // Obtener menú
      const { data: menuData, error: menuError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_available', true)
        .order('category')
        .order('name')

      if (menuError) throw menuError

      setMenu(menuData || [])

      // Obtener reviews (SIN JOIN - lo hacemos manual)
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (reviewsError) {
        console.error('Error fetching reviews:', reviewsError)
        setReviews([])
      } else {
        // Obtener los perfiles de los usuarios manualmente
        if (reviewsData && reviewsData.length > 0) {
          const userIds = [...new Set(reviewsData.map(r => r.user_id))]
          
          const { data: profilesData } = await supabase
            .from('user_profiles')
            .select('id, full_name')
            .in('id', userIds)

          // Combinar reviews con perfiles
          const profilesMap = {}
          profilesData?.forEach(p => {
            profilesMap[p.id] = p
          })

          const reviewsWithProfiles = reviewsData.map(review => ({
            ...review,
            user_profiles: profilesMap[review.user_id] || { full_name: 'Usuario' }
          }))

          setReviews(reviewsWithProfiles)
        } else {
          setReviews([])
        }
      }
    } catch (err) {
      console.error('Error fetching restaurant:', err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (restaurantId) {
      fetchRestaurant()
    }
  }, [restaurantId])

  return {
    restaurant,
    menu,
    reviews,
    loading,
    error,
    refresh: fetchRestaurant
  }
}