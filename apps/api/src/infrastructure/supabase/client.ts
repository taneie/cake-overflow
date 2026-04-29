import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Bindings } from '../../bindings'

export function createSupabaseClient(env: Bindings): SupabaseClient | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return null
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
    },
  })
}
