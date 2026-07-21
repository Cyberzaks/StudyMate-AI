/**
 * StudyMate AI — AI Service
 *
 * Generates AI-powered content (summaries, quizzes, chat, study plans)
 * via the `generate-summary-v2` Supabase Edge Function.
 *
 * Provider-agnostic: the active provider ('groq' | 'fireworks' | 'openai') is
 * configured in src/constants/config.ts and passed to each request.
 * Switching providers requires no frontend code changes.
 *
 * Provides:
 *   - `generateSummary(title, content, signal)`  — structured Markdown summary
 *   - `generateQuiz(title, content, signal)`     — multiple-choice quiz JSON
 *   - `generateChatResponse(messages, context, signal)` — conversational AI
 *   - Automatic retry with exponential backoff for transient failures
 *   - Graceful cancellation via AbortSignal
 *
 * NOTE: Uses raw `fetch` instead of `supabase.functions.invoke()` because
 * the SDK's FunctionsHttpError obscures the real error message from the
 * Edge Function response body. Raw fetch gives us full control over error
 * extraction.
 */

import { supabase } from '../supabase/client'
import { SUPABASE_URL, AI_PROVIDER } from '../constants/config'

// ─── Shared types ───────────────────────────────────────────

export interface QuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface QuizData {
  title: string
  questions: QuizQuestion[]
}

// ─── Retry configuration ────────────────────────────────────

const MAX_RETRIES = 3
const BASE_DELAY_MS = 1000

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/generate-summary-v2`

/**
 * Determine whether an error is transient (safe to retry).
 *  - 5xx server errors → retry
 *  - Network errors / timeouts → retry
 *  - 4xx client errors → do NOT retry (bad request, auth, etc.)
 *  - AbortError → do NOT retry
 */
function isTransientError(error: unknown): boolean {
  if (
    error instanceof DOMException &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  ) {
    return false
  }

  const err = error as Record<string, unknown>
  const status =
    typeof err.status === 'number' ? err.status :
    typeof err.code === 'string' ? parseInt(err.code, 10) : 0

  if (status >= 400 && status < 500) return false
  return status >= 500 || status === 0
}

/**
 * Sleep helper for exponential backoff
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Call the Edge Function via raw fetch so we have full control over
 * error extraction from the response body.
 */
async function callEdgeFunction(
  body: unknown,
  signal?: AbortSignal,
): Promise<Response> {
  // Get the user's current session token for authorization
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

/**
 * Extract a meaningful error message from the Edge Function response.
 * Tries to parse the body as JSON for the real error inside `{ error }`.
 * Falls back to the HTTP status text.
 */
async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const bodyText = await response.text()
    try {
      const parsed = JSON.parse(bodyText)
      if (parsed?.error && typeof parsed.error === 'string') {
        return parsed.error
      }
    } catch {
      // body wasn't JSON — use the raw text
    }
    if (bodyText.trim()) return bodyText.trim()
  } catch {
    // couldn't read body at all
  }

  // Fallback to HTTP status
  if (response.status === 401) {
    return 'Authentication failed. Please log in again.'
  }
  if (response.status === 403) {
    return 'Access denied. You do not have permission.'
  }
  if (response.status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }

  return `Server error (${response.status}). Please try again.`
}

// ─── Summary generation ─────────────────────────────────────

/**
 * Generate an AI summary for the given note by calling the
 * Edge Function with the active provider.
 *
 * @param title   - The note's title
 * @param content - The note's full content (Markdown)
 * @param signal  - Optional AbortSignal for cancellation
 * @returns       - Structured Markdown summary
 */
export async function generateSummary(
  title: string,
  content: string,
  signal?: AbortSignal,
): Promise<string> {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }

      const response = await callEdgeFunction(
        { type: 'summarize', title, content, provider: AI_PROVIDER },
        signal,
      )

      if (!response.ok) {
        const msg = await extractErrorMessage(response)
        throw Object.assign(new Error(msg), { status: response.status })
      }

      const data = await response.json()

      if (!data || typeof data !== 'object' || !('summary' in data)) {
        throw new Error('AI returned an unexpected response format.')
      }

      return (data as { summary: string }).summary
    } catch (err: unknown) {
      if (
        err instanceof DOMException && err.name === 'AbortError'
      ) {
        throw err
      }

      lastError = err instanceof Error ? err : new Error(String(err))

      if (!isTransientError(err)) {
        throw lastError
      }

      if (attempt >= MAX_RETRIES) {
        throw lastError
      }

      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1)
      const jitter = delay * (0.8 + Math.random() * 0.4)

      console.warn(
        `AI retry ${attempt}/${MAX_RETRIES} after ${Math.round(jitter)}ms: ${lastError.message}`,
      )
      await sleep(jitter)
    }
  }

  throw lastError ?? new Error('AI generation failed unexpectedly.')
}

// ─── Quiz generation ────────────────────────────────────────

/**
 * Generate an AI-powered quiz from study material.
 *
 * Calls the Edge Function with `type: 'quiz'` and parses
 * the returned JSON into a structured `QuizData` object.
 *
 * @param title   - The quiz title / note title
 * @param content - The study material to base questions on
 * @param signal  - Optional AbortSignal for cancellation
 * @returns       - Parsed QuizData with title + questions array
 */
export async function generateQuiz(
  title: string,
  content: string,
  signal?: AbortSignal,
): Promise<QuizData> {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }

      const response = await callEdgeFunction(
        { type: 'quiz', title, content, questionCount: 10, provider: AI_PROVIDER },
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
      if (!json || !json.questions || !Array.isArray(json.questions)) {
        throw new Error('AI returned invalid quiz format. Retrying…')
      }

      const validated: QuizData = {
        title: json.title || title || 'Untitled Quiz',
        questions: json.questions.map((q: any, i: number) => ({
          question: q.question || `Question ${i + 1}`,
          options: Array.isArray(q.options) && q.options.length === 4
            ? q.options
            : ['A', 'B', 'C', 'D'],
          correctAnswer:
            typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < 4
              ? q.correctAnswer
              : 0,
          explanation: q.explanation || '',
        })),
      }

      return validated
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err
      }

      lastError = err instanceof Error ? err : new Error(String(err))

      if (!isTransientError(err)) {
        throw lastError
      }

      if (attempt >= MAX_RETRIES) {
        throw lastError
      }

      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1)
      const jitter = delay * (0.8 + Math.random() * 0.4)

      console.warn(
        `AI retry ${attempt}/${MAX_RETRIES} after ${Math.round(jitter)}ms: ${lastError.message}`,
      )
      await sleep(jitter)
    }
  }

  throw lastError ?? new Error('Quiz generation failed unexpectedly.')
}

/**
 * Extract JSON from the AI response text.
 * Handles markdown code fences and stray text around the JSON.
 */
function extractAndParseJson(text: string): any {
  try {
    return JSON.parse(text)
  } catch {
    // noop
  }

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1])
    } catch {
      // noop
    }
  }

  const braceMatch = text.match(/\{[\s\S]*\}/)
  if (braceMatch) {
    try {
      return JSON.parse(braceMatch[0])
    } catch {
      // noop
    }
  }
  return null
}

// ─── Chat generation ────────────────────────────────────────

interface ChatMessageInput {
  role: string
  content: string
}

/**
 * Send a chat message and get an AI response using the student's
 * note as context.
 *
 * Calls the Edge Function with `type: 'chat'` and sends the
 * entire message history so the model has conversational context.
 *
 * @param messages - Array of previous messages (role + content)
 * @param noteContext - Optional note title and content to use as context
 * @param signal   - Optional AbortSignal for cancellation
 * @returns       - The AI response text
 */
export async function generateChatResponse(
  messages: ChatMessageInput[],
  noteContext?: { title: string; content: string } | null,
  signal?: AbortSignal,
): Promise<string> {
  let lastError: Error | null = null

  // Build the messages array for the Edge Function
  const chatMessages: ChatMessageInput[] = []

  // Inject note context as a system message if provided
  if (noteContext?.content) {
    chatMessages.push({
      role: 'system',
      content: `You are a helpful AI study assistant. The student is currently studying "${noteContext.title}". Use the following note content as context when answering questions. If the question cannot be answered from the notes, use your general knowledge but mention that it extends beyond the provided material.\n\nNote content:\n${noteContext.content}`,
    })
  }

  // Add all conversation messages
  for (const msg of messages) {
    chatMessages.push({ role: msg.role, content: msg.content })
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }

      const response = await callEdgeFunction(
        { type: 'chat', messages: chatMessages, provider: AI_PROVIDER },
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

      const content = (data as { content: string }).content
      if (!content.trim()) {
        throw new Error('AI returned an empty response. Retrying…')
      }

      return content
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err
      }

      lastError = err instanceof Error ? err : new Error(String(err))

      if (!isTransientError(err)) {
        throw lastError
      }

      if (attempt >= MAX_RETRIES) {
        throw lastError
      }

      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1)
      const jitter = delay * (0.8 + Math.random() * 0.4)

      console.warn(
        `AI chat retry ${attempt}/${MAX_RETRIES} after ${Math.round(jitter)}ms: ${lastError.message}`,
      )
      await sleep(jitter)
    }
  }

  throw lastError ?? new Error('Chat generation failed unexpectedly.')
}
