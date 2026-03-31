import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://qaiaaecqlxfagphwdspi.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhaWFhZWNxbHhmYWdwaHdkc3BpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5OTQwMTAsImV4cCI6MjA5MDU3MDAxMH0.2pK_llGm6MxoYkuHDrUM-OLcki32JouEmSZe_9aVkjU'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
