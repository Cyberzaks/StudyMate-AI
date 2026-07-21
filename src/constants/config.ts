/**
 * StudyMate AI - App Configuration
 *
 * This file holds non-secret configuration values used across the app.
 * API keys here are "publishable" (safe for frontend code) — never
 * put real secrets here.
 *
 */

// Supabase project URL and anon key — these are safe for frontend use
export const SUPABASE_URL = 'https://rfqfbrqwzshjzwjldjlg.supabase.co'
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJmcWZicnF3enNoanp3amxkamxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI1MTY2MzQsImV4cCI6MjA5ODA5MjYzNH0.jgGsgSZQscF8RfnxeUCwcWbU16cZXkNHbdJZKOJGXJc'

// AI Provider selection — switch by changing this value
// Supported: 'groq' (Llama 3.3 70B) | 'fireworks' (Llama 3.1 70B) and 'openai' (GPT-4-turbo) etc.
export const AI_PROVIDER = 'groq' as const

export type AiProviderName = typeof AI_PROVIDER

// App metadata
export const APP_NAME = 'StudyMate AI'
export const APP_TAGLINE = 'Your Smart Learning Partner'
