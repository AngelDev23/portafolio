import { createBrowserClient } from '@supabase/ssr'
import { getSupabasePublishableKey, getSupabaseUrl, SUPABASE_PUBLIC_KEY_ERROR } from './env'

export function createClient() {
  const supabaseUrl = getSupabaseUrl()
  const supabasePublishableKey = getSupabasePublishableKey()

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(SUPABASE_PUBLIC_KEY_ERROR)
  }

  return createBrowserClient(
    supabaseUrl,
    supabasePublishableKey,
  )
}
