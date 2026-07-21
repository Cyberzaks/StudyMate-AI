/**
 * StudyMate AI - Supabase Client
 * 
 * This creates the Supabase client that all our auth and database
 * calls go through. We import it once here and export it so every
 * component can use the same instance.
 * 
 * 📖 What is Supabase?
 * Supabase is an open-source "Firebase alternative" — it gives us
 * a PostgreSQL database, authentication, storage, and more out of
 * the box. We use it here for user signup/login.
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database.gen'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants/config'

// Create and export the typed Supabase client instance
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY)
