/**
 * StudyMate AI — Quiz Service
 *
 * Handles all Supabase CRUD operations for quiz sessions and questions.
 *
 * Database schema:
 *   quiz_sessions: id, user_id, title, topic, quiz_type, question_count,
 *                  total_questions, score, is_completed, created_at, updated_at
 *   quiz_questions: id, quiz_session_id, question, options, correct_answer,
 *                   explanation, order_index, user_answer, is_correct, created_at
 */

import { supabase } from '../supabase/client'

// ─── Types ───────────────────────────────────────────────────

export interface QuizSession {
  id: string
  user_id: string
  title: string
  topic: string | null
  quiz_type: string | null
  question_count: number | null
  total_questions: number | null
  score: number | null
  is_completed: boolean | null
  created_at: string | null
  updated_at: string | null
}

export interface QuizQuestion {
  id: string
  quiz_session_id: string
  question: string
  options: string[] | null
  correct_answer: string
  explanation: string | null
  order_index: number | null
  user_answer: string | null
  is_correct: boolean | null
  created_at: string | null
}

export interface QuizWithQuestions extends QuizSession {
  questions: QuizQuestion[]
}

export interface QuizStats {
  totalQuizzes: number
  averageScore: number
  highestScore: number
  weeklyCount: number
}

// ─── Create ──────────────────────────────────────────────────

/**
 * Create a new quiz session and insert all questions.
 * Returns the created session with its questions.
 */
export async function createQuizSession(
  userId: string,
  title: string,
  questions: Array<{
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
  }>,
  topic?: string,
): Promise<QuizWithQuestions | null> {
  try {
    // 1. Create the session
    const { data: session, error: sessionError } = await supabase
      .from('quiz_sessions')
      .insert({
        user_id: userId,
        title,
        topic: topic || null,
        quiz_type: 'ai_generated',
        question_count: questions.length,
        total_questions: questions.length,
        score: 0,
        is_completed: false,
      })
      .select()
      .single()

    if (sessionError) throw sessionError
    if (!session) throw new Error('Failed to create quiz session')

    // 2. Insert all questions
    const questionRows = questions.map((q, i) => ({
      quiz_session_id: session.id,
      question: q.question,
      options: q.options,
      correct_answer: q.options[q.correctAnswer],
      explanation: q.explanation,
      order_index: i,
    }))

    const { data: questionsData, error: questionsError } = await supabase
      .from('quiz_questions')
      .insert(questionRows)
      .select()

    if (questionsError) throw questionsError

    return {
      ...session,
      questions: questionsData || [],
    }
  } catch (err) {
    console.error('Failed to create quiz session:', err)
    return null
  }
}

// ─── Read ────────────────────────────────────────────────────

/**
 * Fetch all quiz sessions for a user, most recent first.
 */
export async function getQuizSessions(
  userId: string,
  limit = 50,
): Promise<QuizSession[]> {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch quiz sessions:', error)
    return []
  }

  return data || []
}

/**
 * Fetch a single quiz session with its questions.
 */
export async function getQuizWithQuestions(
  sessionId: string,
): Promise<QuizWithQuestions | null> {
  const { data: session, error: sessionError } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (sessionError || !session) return null

  const { data: questions, error: questionsError } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('quiz_session_id', sessionId)
    .order('order_index', { ascending: true })

  if (questionsError) return null

  return {
    ...session,
    questions: questions || [],
  }
}

/**
 * Get quiz stats for the dashboard.
 */
export async function getQuizStats(userId: string): Promise<QuizStats> {
  const { data: sessions, error } = await supabase
    .from('quiz_sessions')
    .select('score, total_questions, created_at')
    .eq('user_id', userId)
    .eq('is_completed', true)

  if (error) return { totalQuizzes: 0, averageScore: 0, highestScore: 0, weeklyCount: 0 }

  const now = new Date()
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const weekly = sessions.filter((s) => {
    if (!s.created_at) return false
    return new Date(s.created_at) >= oneWeekAgo
  })

  const scores = sessions.map((s) => {
    if (!s.score || !s.total_questions || s.total_questions === 0) return 0
    return Math.round((s.score / s.total_questions) * 100)
  })

  return {
    totalQuizzes: sessions.length,
    averageScore: scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0,
    highestScore: scores.length > 0 ? Math.max(...scores) : 0,
    weeklyCount: weekly.length,
  }
}

/**
 * Fetch recent quiz sessions for activity feed.
 */
export async function getRecentQuizzes(
  userId: string,
  limit = 4,
): Promise<QuizSession[]> {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_completed', true)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) return []
  return data || []
}

// ─── Update ──────────────────────────────────────────────────

/**
 * Submit a user's answer for a specific question.
 */
export async function submitAnswer(
  questionId: string,
  userAnswer: string,
  isCorrect: boolean,
): Promise<boolean> {
  const { error } = await supabase
    .from('quiz_questions')
    .update({
      user_answer: userAnswer,
      is_correct: isCorrect,
    })
    .eq('id', questionId)

  if (error) {
    console.error('Failed to submit answer:', error)
    return false
  }
  return true
}

/**
 * Complete a quiz session and save the final score.
 */
export async function completeQuizSession(
  sessionId: string,
  score: number,
): Promise<boolean> {
  const { error } = await supabase
    .from('quiz_sessions')
    .update({
      score,
      is_completed: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', sessionId)

  if (error) {
    console.error('Failed to complete quiz session:', error)
    return false
  }
  return true
}

// ─── Delete ──────────────────────────────────────────────────

/**
 * Delete a quiz session and all its questions.
 */
export async function deleteQuizSession(sessionId: string): Promise<boolean> {
  // Questions are cascade-deleted by the FK constraint
  const { error } = await supabase
    .from('quiz_sessions')
    .delete()
    .eq('id', sessionId)

  if (error) {
    console.error('Failed to delete quiz session:', error)
    return false
  }
  return true
}