/**
 * StudyMate AI — Planner Service
 *
 * Generates AI-powered study plans via the `generate-summary-v2` Edge Function
 * with type: "plan", and handles all CRUD operations for study_plans and
 * study_sessions in Supabase.
 *
 * Provider-agnostic: the active provider ('groq' | 'fireworks' | 'openai') is
 * configured in src/constants/config.ts and passed to each request.
 * Switching providers requires no frontend code changes.
 */

import { supabase } from '../supabase/client'
import { SUPABASE_URL, AI_PROVIDER } from '../constants/config'

// ─── Types ───────────────────────────────────────────────────

export interface PlanConfig {
  noteTitle: string
  noteContent: string
  subject: string
  examDate: string       // YYYY-MM-DD
  durationDays: number
  dailyHours: number
  intensity: 'Light' | 'Moderate' | 'Intensive'
  learningGoal: string
}

export interface StudyPlanDay {
  day: number
  date: string          // YYYY-MM-DD
  topics: string[]
  tasks: string[]
  estimatedMinutes: number
  revisionReminder: string
  practiceQuestions: string[]
  motivationTip: string
}

export interface GeneratedPlan {
  title: string
  goal: string
  totalDays: number
  dailyHours: number
  intensity: string
  days: StudyPlanDay[]
}

// Saved plan shape from Supabase (study_plans + study_sessions joined)
export interface SavedPlan {
  id: string
  user_id: string
  title: string
  description: string | null
  subject: string | null
  start_date: string | null
  end_date: string | null
  is_active: boolean | null
  created_at: string | null
  updated_at: string | null
  sessions: SavedSession[]
}

export interface SavedSession {
  id: string
  study_plan_id: string
  title: string
  topic: string | null
  duration_minutes: number | null
  scheduled_date: string | null
  scheduled_time: string | null
  is_completed: boolean | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

// ─── Edge Function call ─────────────────────────────────────

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/generate-summary-v2`

const MAX_RETRIES = 3
const BASE_DELAY_MS = 1000

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isTransientError(error: unknown): boolean {
  if (error instanceof DOMException && (error.name === 'AbortError' || error.name === 'TimeoutError')) {
    return false
  }
  const err = error as Record<string, unknown>
  const status =
    typeof err.status === 'number' ? err.status
    : typeof err.code === 'string' ? parseInt(err.code, 10)
    : 0
  if (status >= 400 && status < 500) return false
  return status >= 500 || status === 0
}

async function callEdgeFunction(
  body: unknown,
  signal?: AbortSignal,
): Promise<Response> {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const token = session?.access_token ?? ''

  const response = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Client-Info': 'supabase-js/2.108.2',
    },
    body: JSON.stringify(body),
    signal,
  })

  return response
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const bodyText = await response.text()
    try {
      const parsed = JSON.parse(bodyText)
      if (parsed?.error && typeof parsed.error === 'string') return parsed.error
    } catch { /* noop */ }
    if (bodyText.trim()) return bodyText.trim()
  } catch { /* noop */ }
  if (response.status === 401) return 'Authentication failed. Please log in again.'
  if (response.status === 403) return 'Access denied.'
  if (response.status === 429) return 'Too many requests. Please wait a moment.'
  return `Server error (${response.status}). Please try again.`
}

function extractAndParseJson(text: string): any {
  try {
    return JSON.parse(text)
  } catch { /* noop */ }

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1]) } catch { /* noop */ }
  }

  const braceMatch = text.match(/\{[\s\S]*\}/)
  if (braceMatch) {
    try { return JSON.parse(braceMatch[0]) } catch { /* noop */ }
  }

  return null
}

// ─── AI Plan Generation ─────────────────────────────────────

const PLAN_PROMPT_TEMPLATE = `You are an expert study planner. Create a detailed study plan as JSON.

Return ONLY valid JSON — no markdown, no code fences, no extra text.

The JSON must use this EXACT structure:
{
  "title": "Plan title based on subject and goal",
  "goal": "The user's stated learning goal",
  "totalDays": <number of days>,
  "dailyHours": <hours per day>,
  "intensity": "<Light|Moderate|Intensive>",
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "topics": ["Topic 1", "Topic 2"],
      "tasks": ["Task description 1", "Task description 2"],
      "estimatedMinutes": 120,
      "revisionReminder": "What to review from previous days",
      "practiceQuestions": ["Question 1?", "Question 2?"],
      "motivationTip": "Encouraging message"
    }
  ]
}

Guidelines:
- Distribute topics evenly across the total days.
- Start from tomorrow's date.
- Increase complexity over time (foundations first, then advanced).
- Include regular revision sessions (every 3-4 days).
- Practice questions should test understanding, not just recall.
- Each day: estimated minutes should roughly equal dailyHours * 60.
- For "Intensive" intensity, pack more topics and tasks per day.
- For "Light" intensity, keep sessions shorter and include breaks.
- Be realistic — don't overload any single day.`

export async function generateStudyPlan(
  config: PlanConfig,
  signal?: AbortSignal,
): Promise<GeneratedPlan> {
  let lastError: Error | null = null

  // Calculate start date (tomorrow) and end date
  const startDate = new Date()
  startDate.setDate(startDate.getDate() + 1)
  const startDateStr = startDate.toISOString().split('T')[0]

  const userPrompt = `STUDY PLAN REQUEST
===================
Subject: ${config.subject}
Note Title: ${config.noteTitle}
Note Content: ${config.noteContent.slice(0, 4000)}
Exam Date: ${config.examDate}
Duration: ${config.durationDays} days (${startDateStr} to ???)
Daily Study Hours: ${config.dailyHours}
Intensity: ${config.intensity}
Learning Goal: ${config.learningGoal}

Now generate the complete study plan JSON following the exact format specified.`

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')

      const response = await callEdgeFunction(
        {
          type: 'plan',
          title: config.subject || config.noteTitle,
          subject: config.subject,
          content: `Notes: ${config.noteContent.slice(0, 3000)}\n\nInstruction: ${PLAN_PROMPT_TEMPLATE}\n\n${userPrompt}`,
          duration: `${config.durationDays} days, ${config.dailyHours} hours/day, ${config.intensity} intensity`,
          provider: AI_PROVIDER,
        },
        signal,
      )

      if (!response.ok) {
        const msg = await extractErrorMessage(response)
        throw Object.assign(new Error(msg), { status: response.status })
      }

      const data = await response.json()
      if (!data || typeof data !== 'object' || !('content' in data)) {
        throw new Error('AI returned an unexpected response format.')
      }

      const rawContent = (data as { content: string }).content
      const json = extractAndParseJson(rawContent)

      if (!json || !json.days || !Array.isArray(json.days) || json.days.length === 0) {
        throw new Error('AI returned an invalid plan format. Retrying…')
      }

      // Validate and fill missing dates
      const validatedDays: StudyPlanDay[] = json.days.map((d: any, i: number) => {
        const dayDate = new Date(startDate)
        dayDate.setDate(dayDate.getDate() + i)
        return {
          day: d.day || i + 1,
          date: d.date || dayDate.toISOString().split('T')[0],
          topics: Array.isArray(d.topics) ? d.topics : [d.topics || `Topic ${i + 1}`].filter(Boolean),
          tasks: Array.isArray(d.tasks) ? d.tasks : [d.tasks || `Study ${d.topics || `Day ${i + 1} topics`}`].filter(Boolean),
          estimatedMinutes: typeof d.estimatedMinutes === 'number' ? d.estimatedMinutes : Math.round(config.dailyHours * 60),
          revisionReminder: d.revisionReminder || d.revision || '',
          practiceQuestions: Array.isArray(d.practiceQuestions) ? d.practiceQuestions : [d.practiceQuestions || ''].filter(Boolean),
          motivationTip: d.motivationTip || d.motivation || 'Stay consistent and you will succeed!',
        }
      })

      return {
        title: json.title || `${config.subject} Study Plan`,
        goal: json.goal || config.learningGoal,
        totalDays: json.totalDays || config.durationDays,
        dailyHours: json.dailyHours || config.dailyHours,
        intensity: json.intensity || config.intensity,
        days: validatedDays,
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err

      lastError = err instanceof Error ? err : new Error(String(err))
      if (!isTransientError(err)) throw lastError

      if (attempt >= MAX_RETRIES) throw lastError

      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1)
      const jitter = delay * (0.8 + Math.random() * 0.4)
      console.warn(`Plan retry ${attempt}/${MAX_RETRIES} after ${Math.round(jitter)}ms: ${lastError.message}`)
      await sleep(jitter)
    }
  }

  throw lastError ?? new Error('Plan generation failed unexpectedly.')
}

// ─── Supabase CRUD ──────────────────────────────────────────

/**
 * Save a generated plan to Supabase (study_plans + study_sessions).
 * Returns the created plan ID, or null on failure.
 */
export async function savePlan(
  userId: string,
  plan: GeneratedPlan,
  startDate: string,
  endDate: string,
): Promise<string | null> {
  try {
    // 1. Insert the plan
    const { data: planRow, error: planError } = await supabase
      .from('study_plans')
      .insert({
        user_id: userId,
        title: plan.title,
        description: plan.goal,
        subject: '',
        start_date: startDate,
        end_date: endDate,
        is_active: true,
      })
      .select()
      .single()

    if (planError) throw planError
    if (!planRow) throw new Error('Failed to create plan row')

    // 2. Insert all sessions
    const sessionRows = plan.days.map((day) => ({
      study_plan_id: planRow.id,
      title: `Day ${day.day} — ${day.topics.join(', ').slice(0, 100)}`,
      topic: day.topics.join(', '),
      duration_minutes: day.estimatedMinutes,
      scheduled_date: day.date,
      scheduled_time: null,
      is_completed: false,
      notes: JSON.stringify({
        tasks: day.tasks,
        revisionReminder: day.revisionReminder,
        practiceQuestions: day.practiceQuestions,
        motivationTip: day.motivationTip,
      }),
    }))

    const { error: sessionsError } = await supabase
      .from('study_sessions')
      .insert(sessionRows)

    if (sessionsError) throw sessionsError

    return planRow.id
  } catch (err) {
    console.error('Failed to save plan:', err)
    return null
  }
}

/**
 * Load all saved plans for a user, with their sessions.
 */
export async function loadPlans(userId: string): Promise<SavedPlan[]> {
  try {
    const { data: plans, error } = await supabase
      .from('study_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    if (!plans) return []

    const result: SavedPlan[] = []

    for (const plan of plans) {
      const { data: sessions, error: sErr } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('study_plan_id', plan.id)
        .order('scheduled_date', { ascending: true })

      if (sErr) continue

      result.push({
        ...plan,
        sessions: sessions || [],
      })
    }

    return result
  } catch (err) {
    console.error('Failed to load plans:', err)
    return []
  }
}

/**
 * Delete a plan and its sessions (cascade).
 */
export async function deletePlan(planId: string): Promise<boolean> {
  const { error } = await supabase
    .from('study_plans')
    .delete()
    .eq('id', planId)

  if (error) {
    console.error('Failed to delete plan:', error)
    return false
  }
  return true
}

/**
 * Toggle a session's completed status.
 */
export async function toggleSessionComplete(
  sessionId: string,
  isCompleted: boolean,
): Promise<boolean> {
  const { error } = await supabase
    .from('study_sessions')
    .update({
      is_completed: isCompleted,
      updated_at: new Date().toISOString(),
    })
    .eq('id', sessionId)

  if (error) {
    console.error('Failed to toggle session:', error)
    return false
  }
  return true
}

/**
 * Update session notes (progress data).
 */
export async function updateSessionNotes(
  sessionId: string,
  notes: Record<string, unknown>,
): Promise<boolean> {
  const { error } = await supabase
    .from('study_sessions')
    .update({
      notes: JSON.stringify(notes),
      updated_at: new Date().toISOString(),
    })
    .eq('id', sessionId)

  if (error) {
    console.error('Failed to update session notes:', error)
    return false
  }
  return true
}