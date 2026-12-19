import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && key && url.startsWith('http'))

// When not configured we still export a client-shaped placeholder in a safe way by
// creating a client with dummy values; the app checks isSupabaseConfigured before using it.
export const supabase: SupabaseClient = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'public-anon-key-placeholder',
)
