import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://bdnwtxhoulgrzoigpynu.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJkbnd0eGhvdWxncnpvaWdweW51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNTMwMjYsImV4cCI6MjA4OTkyOTAyNn0.5QcfQd06oSt6dEIAV1tdrF4brF9MMc4YRQ5V98ULhCk'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
