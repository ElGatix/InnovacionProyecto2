// src/test-supabase.js
import { supabase, getRestaurants } from './lib/supabase'

export const testConnection = async () => {
  console.log('🔍 Testing Supabase connection...')
  
  try {
    // Test 1: Verificar conexión básica
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    console.log('✅ Supabase client initialized')
    console.log('Session:', session ? 'Active' : 'No session')
    
    // Test 2: Obtener restaurantes
    const { data: restaurants, error: restaurantsError } = await getRestaurants()
    
    if (restaurantsError) {
      console.error('❌ Error fetching restaurants:', restaurantsError)
    } else {
      console.log('✅ Restaurants fetched:', restaurants?.length || 0)
      if (restaurants && restaurants.length > 0) {
        console.log('First restaurant:', restaurants[0].name)
      }
    }
    
    return true
  } catch (error) {
    console.error('❌ Connection test failed:', error)
    return false
  }
}