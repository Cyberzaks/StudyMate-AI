/**
 * StudyMate AI — Quiz History Page
 *
 * Full-page view listing all previously taken AI-generated quizzes.
 * Supports:
 *   - View quiz results
 *   - Search by title
 *   - Delete quizzes
 *   - Retake quizzes
 *   - View previous scores
 *
 * Fetches data from the `quiz_sessions` + `quiz_questions` tables.
 */

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getQuizSessions, deleteQuizSession, getQuizWithQuestions } from '../../services/quizService'
import type { QuizSession, QuizWithQuestions } from '../../services/quizService'
import toast from 'react-hot-toast'
import QuizResults from './QuizResults'
import QuizTaking from './QuizTaking'
import ConfirmDialog from '../dashboard/ConfirmDialog'
import {
  FiZap,
  FiSearch,
  FiTrash2,
  FiArrowLeft,
  FiClock,
  FiBarChart2,
  FiRotateCcw,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi'

// ─── Helpers ─────────────────────────────────────────────────

function formatDate(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  const now = new Date()
  const diffHrs = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

  if (diffHrs < 1) return 'Just now'
  if (diffHrs < 24) return `${Math.floor(diffHrs)}h ago`
  if (diffHrs < 48) return 'Yesterday'
  if (diffHrs < 168) return `${Math.floor(diffHrs / 24)}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  })
}

function getScorePct(score: number | null, total: number | null): number {
  if (!score || !total || total === 0) return 0
  return Math.round((score / total) * 100)
}

function getGradeColor(pct: number): string {
  if (pct >= 80) return 'text-emerald-400'
  if (pct >= 60) return 'text-amber-400'
  return 'text-destructive'
}

function getGradeLabel(pct: number): string {
  if (pct >= 90) return 'A'
  if (pct >= 80) return 'B'
  if (pct >= 70) return 'C'
  if (pct >= 60) return 'D'
  return 'F'
}

// ─── Component ───────────────────────────────────────────────

interface QuizHistoryPageProps {
  /** Called when user wants to generate a new quiz */
  onNewQuiz: () => void
  /** Called when user wants to go back */
  onBack?: () => void
}

export default function QuizHistoryPage({ onNewQuiz, onBack }: QuizHistoryPageProps) {
  const { user } = useAuth()

  // List state
  const [sessions, setSessions] = useState<QuizSession[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Detail state
  const [selectedQuiz, setSelectedQuiz] = useState<QuizWithQuestions | null>(null)
  const [detailMode, setDetailMode] = useState<'results' | 'retake'>('results')
  const [retakeAnswers, setRetakeAnswers] = useState<number[] | null>(null)

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<QuizSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  /** Fetch all quiz sessions */
  const fetchSessions = useCallback(async () => {
    if (!user) return
    try {
      const data = await getQuizSessions(user.id)
      setSessions(data || [])
    } catch (err) {
      console.error('Failed to load quiz history:', err)
      toast.error('Failed to load quiz history')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    setLoading(true)
    fetchSessions()
  }, [fetchSessions])

  /** Open quiz results */
  const handleViewResults = async (session: QuizSession) => {
    if (!session.id) return
    const full = await getQuizWithQuestions(session.id)
    if (full) {
      setSelectedQuiz(full)
      setDetailMode('results')
      setRetakeAnswers(null)
    } else {
      toast.error('Failed to load quiz details')
    }
  }

  /** Retake a quiz */
  const handleRetake = async (session: QuizSession) => {
    const full = await getQuizWithQuestions(session.id)
    if (full && full.questions.length > 0) {
      setSelectedQuiz(full)
      setDetailMode('retake')
    } else {
      toast.error('No questions found for this quiz')
    }
  }

  /** Handle quiz submission during retake */
  const handleRetakeSubmit = (answers: number[]) => {
    setRetakeAnswers(answers)
    setDetailMode('results')
  }

  /** Delete a quiz */
  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const ok = await deleteQuizSession(deleteTarget.id)
      if (ok) {
        toast.success('Quiz deleted')
        setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id))
        setDeleteTarget(null)
        if (selectedQuiz?.id === deleteTarget.id) {
          setSelectedQuiz(null)
        }
      } else {
        toast.error('Failed to delete quiz')
      }
    } catch {
      toast.error('Failed to delete quiz')
    } finally {
      setDeleting(false)
    }
  }

  // Filter
  const filtered = searchQuery
    ? sessions.filter((s) =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : sessions

  // ── Quiz detail mode ──
  if (selectedQuiz && selectedQuiz.questions.length > 0) {
    const qData = selectedQuiz.questions.map((q) => ({
      question: q.question,
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswer: (Array.isArray(q.options) ? q.options : []).indexOf(q.correct_answer),
      explanation: q.explanation || '',
    }))

    // Retake mode
    if (detailMode === 'retake') {
      return (
        <QuizTaking
          title={`Retake: ${selectedQuiz.title}`}
          questions={qData}
          onSubmit={handleRetakeSubmit}
          onCancel={() => {
            setSelectedQuiz(null)
            setRetakeAnswers(null)
          }}
          timeLimitMinutes={0}
        />
      )
    }

    // Results mode (with retake answers or original scores)
    const userAnswers = retakeAnswers
      ? retakeAnswers
      : selectedQuiz.questions.map((q) => {
          const options = Array.isArray(q.options) ? q.options : []
          return options.indexOf(q.user_answer || '')
        })

    return (
      <div className="animate-fade-in">
        <button
          onClick={() => {
            setSelectedQuiz(null)
            setRetakeAnswers(null)
          }}
          className="inline-flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer mb-6"
        >
          <FiArrowLeft size={16} />
          Back to history
        </button>
        <QuizResults
          title={selectedQuiz.title}
          questions={qData}
          userAnswers={userAnswers}
          onRetry={() => setDetailMode('retake')}
          onNewQuiz={onNewQuiz}
          onBackToHistory={() => {
            setSelectedQuiz(null)
            setRetakeAnswers(null)
            fetchSessions()
          }}
        />
      </div>
    )
  }

  // ── List view ──
  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Quiz History</h1>
          <p className="text-sm text-foreground/60 mt-1">
            Review your past quiz results and retake quizzes.
          </p>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
          >
            <FiArrowLeft size={16} />
            Back
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <FiSearch
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
        />
        <input
          type="text"
          placeholder="Search quizzes by title…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-colors duration-200"
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((session) => {
            const pct = getScorePct(session.score, session.total_questions)
            const isCompleted = session.is_completed
            return (
              <div
                key={session.id}
                className="p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-all duration-200"
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center mt-0.5">
                    <FiZap size={18} className="text-amber-400" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {session.title}
                      </p>
                      {isCompleted && (
                        <span className={`text-xs font-bold ${getGradeColor(pct)}`}>
                          {getGradeLabel(pct)} · {pct}%
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-foreground/40">
                      <span className="flex items-center gap-1">
                        <FiBarChart2 size={12} />
                        {session.score ?? 0}/{session.total_questions ?? 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiClock size={12} />
                        {formatDate(session.created_at)}
                      </span>
                      {!isCompleted && (
                        <span className="text-amber-400/70">In progress</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex items-center gap-1">
                    {isCompleted && (
                      <button
                        onClick={() => handleViewResults(session)}
                        className="p-2 rounded-lg text-foreground/40 hover:text-primary hover:bg-primary/10 transition-all duration-200 cursor-pointer"
                        title="View results"
                      >
                        <FiCheckCircle size={15} />
                      </button>
                    )}
                    {isCompleted && (
                      <button
                        onClick={() => handleRetake(session)}
                        className="p-2 rounded-lg text-foreground/40 hover:text-amber-400 hover:bg-amber-500/10 transition-all duration-200 cursor-pointer"
                        title="Retake"
                      >
                        <FiRotateCcw size={15} />
                      </button>
                    )}
                    <button
                      onClick={() => setDeleteTarget(session)}
                      className="p-2 rounded-lg text-foreground/30 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer"
                      title="Delete"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : sessions.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl bg-card border border-border p-12 text-center flex flex-col items-center justify-center min-h-[320px]">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 mb-5">
            <FiZap size={28} className="text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No quizzes yet</h3>
          <p className="text-sm text-foreground/50 max-w-sm mx-auto leading-relaxed">
            Generate your first quiz from a saved note to test your knowledge.
            Completed quizzes will appear here.
          </p>
          <button
            onClick={onNewQuiz}
            className="mt-6 px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer"
          >
            Generate Quiz
          </button>
        </div>
      ) : (
        /* No search results */
        <div className="rounded-xl bg-card border border-border p-12 text-center">
          <p className="text-sm text-foreground/50">
            No quizzes match &quot;{searchQuery}&quot;
          </p>
        </div>
      )}

      {/* Delete dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Quiz"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? All questions and results will be permanently removed.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}