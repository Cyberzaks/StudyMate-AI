// Auto-generated TypeScript types for the StudyMate AI Supabase database

import type { Database as RawDatabase } from './database.gen'

// Re-export the full Database type from the Supabase generator
export type { Json } from './database.gen'

// Convenience type aliases
export type ChatSession = RawDatabase['public']['Tables']['chat_sessions']['Row']
export type ChatMessage = RawDatabase['public']['Tables']['chat_messages']['Row']
export type Note = RawDatabase['public']['Tables']['notes']['Row']
export type Summary = RawDatabase['public']['Tables']['summaries']['Row']
export type QuizSession = RawDatabase['public']['Tables']['quiz_sessions']['Row']
export type QuizQuestion = RawDatabase['public']['Tables']['quiz_questions']['Row']

// Insert/Update types
export type ChatSessionInsert = RawDatabase['public']['Tables']['chat_sessions']['Insert']
export type ChatMessageInsert = RawDatabase['public']['Tables']['chat_messages']['Insert']
export type NoteInsert = RawDatabase['public']['Tables']['notes']['Insert']
export type SummaryInsert = RawDatabase['public']['Tables']['summaries']['Insert']

export type { RawDatabase as Database }