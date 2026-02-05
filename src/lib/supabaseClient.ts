import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://frgrhrothpzqnwoibron.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_3KU7olHRupLpAhP7mYwSWg_HfzuFMfb'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
