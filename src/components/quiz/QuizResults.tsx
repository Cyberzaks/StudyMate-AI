/**
 * StudyMate AI — Quiz Results Page
 *
 * Displays quiz results with:
 *   - Final score, percentage, grade (A–F)
 *   - Encouraging feedback message
 *   - Time taken (optional)
 *   - Correct / Incorrect counts
 *   - Review mode to view each question with correct answer & explanation
 *   - Retry and "Generate Another Quiz" buttons
 */

import { useState, useEffect, useCallback } from 'react'
import type { QuizQuestionData } from './QuizTaking'
import {
  FiAward,
  FiCheckCircle,
  FiXCircle,
  FiRotateCcw,
  FiPlus,
  FiBarChart2,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi'

// ─── Types ───────────────────────────────────────────────────

interface QuizResultsProps {
  title: string
  questions: QuizQuestionData[]
  /** The user's selected answers (index into options) */
  userAnswers: number[]
  /** Time taken in seconds (optional) */
  timeTaken?: number
  /** Called when user wants to retry the same quiz */
  onRetry: () => void
  /** Called when user wants to generate a new quiz */
  onNewQuiz: () => void
  /** Called when user wants to go back to history */
  onBackToHistory?: () => void
}

// ─── Helpers ─────────────────────────────────────────────────

function getGrade(pct: number): { letter: string; color: string; message: string } {
  if (pct >= 90) return { letter: 'A', color: 'text-emerald-400', message: 'Excellent!' }
  if (pct >= 80) return { letter: 'B', color: 'text-blue-400', message: 'Great job!' }
  if (pct >= 70) return { letter: 'C', color: 'text-amber-400', message: 'Keep practicing!' }
  if (pct >= 60) return { letter: 'D', color: 'text-orange-400', message: 'Almost there!' }
  return { letter: 'F', color: 'text-destructive', message: 'Keep studying!' }
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0) return `${s}s`
  return `${m}m ${s}s`
}

// ─── Component ───────────────────────────────────────────────

export default function QuizResults({
  title,
  questions,
  userAnswers,
  timeTaken,
  onRetry,
  onNewQuiz,
  onBackToHistory,
}: QuizResultsProps) {
  const total = questions.length

  // Calculate results
  const results = questions.map((q, i) => ({
    ...q,
    userAnswer: userAnswers[i] ?? -1,
    isCorrect: (userAnswers[i] ?? -1) === q.correctAnswer,
  }))

  const correctCount = results.filter((r) => r.isCorrect).length
  const incorrectCount = total - correctCount
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0
  const grade = getGrade(percentage)

  // Review mode
  const [reviewMode, setReviewMode] = useState(false)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null)

  // Animated counter
  const [displayPct, setDisplayPct] = useState(0)
  useEffect(() => {
    if (displayPct >= percentage) return
    const interval = setInterval(() => {
      setDisplayPct((prev) => {
        if (prev >= percentage) {
          clearInterval(interval)
          return percentage
        }
        return prev + 1
      })
    }, 20)
    return () => clearInterval(interval)
  }, [percentage, displayPct])

  // Highlight color based on score
  const scoreColor =
    percentage >= 80
      ? 'text-emerald-400'
      : percentage >= 60
      ? 'text-amber-400'
      : 'text-destructive'

  // ── Review Mode ───────────────────────────────────────
  if (reviewMode) {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">
              Review Answers — {grade.message}
            </h1>
            <p className="text-xs text-foreground/50 mt-0.5">
              {correctCount} correct, {incorrectCount} incorrect ({percentage}%)
            </p>
          </div>
          <button
            onClick={() => setReviewMode(false)}
            className="px-3 py-2 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer"
          >
            Back to Results
          </button>
        </div>

        <div className="space-y-3">
          {results.map((r, idx) => {
            const isExpanded = expandedQuestion === idx
            const letter = String.fromCharCode(65 + r.correctAnswer)

            return (
              <div
                key={idx}
                className={`rounded-xl border overflow-hidden transition-all duration-200 ${
                  r.isCorrect
                    ? 'border-emerald-500/20 bg-emerald-500/5'
                    : 'border-destructive/20 bg-destructive/5'
                }`}
              >
                {/* Question summary bar */}
                <button
                  onClick={() => setExpandedQuestion(isExpanded ? null : idx)}
                  className="w-full flex items-start gap-3 p-4 text-left cursor-pointer"
                >
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                      r.isCorrect ? 'bg-emerald-500/15' : 'bg-destructive/15'
                    }`}
                  >
                    {r.isCorrect ? (
                      <FiCheckCircle size={16} className="text-emerald-400" />
                    ) : (
                      <FiXCircle size={16} className="text-destructive" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-foreground/40">
                        Q{idx + 1}
                      </span>
                      {!r.isCorrect && (
                        <span className="text-xs text-destructive">
                          Correct answer: {letter}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-foreground leading-relaxed line-clamp-2">
                      {r.question}
                    </p>
                  </div>
                  {isExpanded ? (
                    <FiChevronUp size={16} className="text-foreground/30 flex-shrink-0 mt-1" />
                  ) : (
                    <FiChevronDown size={16} className="text-foreground/30 flex-shrink-0 mt-1" />
                  )}
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-border/50">
                    <div className="mt-3 space-y-2">
                      {/* Options */}
                      <div className="space-y-1.5">
                        {r.options.map((opt, oi) => {
                          const isUserChoice = r.userAnswer === oi
                          const isCorrectChoice = r.correctAnswer === oi

                          let optStyle = 'border-border/50 text-foreground/60'
                          let badgeStyle = 'bg-muted text-foreground/40'

                          if (isCorrectChoice) {
                            optStyle = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                            badgeStyle = 'bg-emerald-500/20 text-emerald-400'
                          } else if (isUserChoice && !isCorrectChoice) {
                            optStyle = 'border-destructive/40 bg-destructive/10 text-destructive'
                            badgeStyle = 'bg-destructive/20 text-destructive'
                          }

                          const label = String.fromCharCode(65 + oi)

                          return (
                            <div
                              key={oi}
                              className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs transition-all ${optStyle}`}
                            >
                              <span
                                className={`flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${badgeStyle}`}
                              >
                                {label}
                              </span>
                              <span>{opt}</span>
                              {isCorrectChoice && (
                                <FiCheckCircle size={12} className="ml-auto flex-shrink-0 text-emerald-400" />
                              )}
                              {isUserChoice && !isCorrectChoice && (
                                <FiXCircle size={12} className="ml-auto flex-shrink-0 text-destructive" />
                              )}
                            </div>
                          )
                        })}
                      </div>

                      {/* Explanation */}
                      <div className="mt-3 p-3 rounded-lg bg-background border border-border">
                        <p className="text-xs font-semibold text-foreground/70 mb-1">
                          Explanation
                        </p>
                        <p className="text-xs text-foreground/60 leading-relaxed">
                          {r.explanation || 'No explanation provided.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // ── Results View ──────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Score card */}
      <div className="rounded-2xl bg-card border border-border overflow-hidden mb-6">
        {/* Score header */}
        <div className="px-6 pt-8 pb-6 text-center border-b border-border">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/10 mb-4">
            <FiAward size={36} className={scoreColor} />
          </div>

          {/* Animated score */}
          <div className="flex items-baseline justify-center gap-1.5 mb-2">
            <span className={`text-5xl font-bold ${scoreColor} transition-all duration-300`}>
              {displayPct}
            </span>
            <span className="text-2xl font-bold text-foreground/40">%</span>
          </div>

          {/* Grade badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border mb-2">
            <span className={`text-lg font-bold ${grade.color}`}>{grade.letter}</span>
            <span className="text-sm text-foreground/60">Grade</span>
          </div>

          <p className={`text-base font-semibold ${grade.color} mt-2`}>
            {grade.message}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 divide-x divide-y sm:divide-y-0 border-b border-border">
          <div className="p-5 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiCheckCircle size={14} className="text-emerald-400" />
              <span className="text-xl font-bold text-emerald-400">{correctCount}</span>
            </div>
            <p className="text-xs text-foreground/50">Correct</p>
          </div>
          <div className="p-5 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiXCircle size={14} className="text-destructive" />
              <span className="text-xl font-bold text-destructive">{incorrectCount}</span>
            </div>
            <p className="text-xs text-foreground/50">Incorrect</p>
          </div>
          <div className="p-5 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiBarChart2 size={14} className="text-primary" />
              <span className="text-xl font-bold text-primary">{total}</span>
            </div>
            <p className="text-xs text-foreground/50">Questions</p>
          </div>
          <div className="p-5 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiAward size={14} className="text-amber-400" />
              <span className="text-xl font-bold text-amber-400">
                {timeTaken ? formatTime(timeTaken) : '—'}
              </span>
            </div>
            <p className="text-xs text-foreground/50">Time Taken</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-6 py-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-white hover:opacity-90 transition-all duration-200 cursor-pointer"
          >
            <FiRotateCcw size={15} />
            Retry Quiz
          </button>

          <button
            onClick={onNewQuiz}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-all duration-200 cursor-pointer"
          >
            <FiPlus size={15} />
            Generate Another Quiz
          </button>

          <button
            onClick={() => setReviewMode(true)}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer"
          >
            Review Answers
          </button>

          {onBackToHistory && (
            <button
              onClick={onBackToHistory}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-foreground/40 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer"
            >
              Back to History
            </button>
          )}
        </div>
      </div>

      {/* Score breakdown bar */}
      {total > 0 && (
        <div className="rounded-xl bg-card border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3">Score Breakdown</h3>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-destructive transition-all duration-1000 ease-out"
              style={{
                background: `linear-gradient(90deg, #10b981 ${correctCount / total * 50}%, #f59e0b ${
                  correctCount / total * 75
                }%, #ef4444 100%)`,
                width: '100%',
                clipPath: `inset(0 ${100 - (correctCount / total) * 100}% 0 0)`,
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-foreground/40 mt-2">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      )}
    </div>
  )
}