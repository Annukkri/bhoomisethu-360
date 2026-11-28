import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jpxheckddjjqtqtdecah.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_24_tFXrZKW4z29YRvJ0xvg_P-TqewYq'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
})
