/**
 * StudyMate AI — Quiz Taking Interface
 *
 * Displays an interactive quiz with:
 *   - Progress bar with question counter
 *   - Current question with 4 multiple-choice options
 *   - Previous / Next navigation buttons
 *   - Optional countdown timer
 *   - Option to submit when all questions are answered
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiSend,
} from 'react-icons/fi'

// ─── Types ───────────────────────────────────────────────────

export interface QuizQuestionData {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface QuizTakingProps {
  title: string
  questions: QuizQuestionData[]
  /** Called when user submits completed quiz */
  onSubmit: (answers: number[]) => void
  /** Called when user wants to abort the quiz */
  onCancel: () => void
  /** Optional timer limit in minutes (0 or undefined = no timer) */
  timeLimitMinutes?: number
}

// ─── Component ───────────────────────────────────────────────

export default function QuizTaking({
  title,
  questions,
  onSubmit,
  onCancel,
  timeLimitMinutes,
}: QuizTakingProps) {
  const total = questions.length
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>(new Array(total).fill(-1))
  const [timeRemaining, setTimeRemaining] = useState(
    timeLimitMinutes ? timeLimitMinutes * 60 : 0,
  )
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [timeUp, setTimeUp] = useState(false)

  // ── Timer ──────────────────────────────────────────────
  useEffect(() => {
    if (!timeLimitMinutes || timeLimitMinutes <= 0) return

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          setTimeUp(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [timeLimitMinutes])

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeUp) {
      onSubmit(answers)
    }
  }, [timeUp, answers, onSubmit])

  // ── Answer selection ───────────────────────────────────
  const handleSelect = useCallback(
    (optionIndex: number) => {
      setAnswers((prev) => {
        const next = [...prev]
        next[currentIndex] = optionIndex
        return next
      })
    },
    [currentIndex],
  )

  // ── Navigation ─────────────────────────────────────────
  const goNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1)
    }
  }, [currentIndex, total])

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1)
    }
  }, [currentIndex])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
      if (e.key >= '1' && e.key <= '4') {
        handleSelect(parseInt(e.key, 10) - 1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [goNext, goPrev, handleSelect])

  // ── Submit check ───────────────────────────────────────
  const answeredCount = answers.filter((a) => a >= 0).length
  const allAnswered = answeredCount === total

  const current = questions[currentIndex]
  const selectedAnswer = answers[currentIndex]

  // Format timer
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const progressPct = ((currentIndex + 1) / total) * 100
  const answerPct = (answeredCount / total) * 100

  const isTimerLow = timeLimitMinutes && timeRemaining <= 60

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-xl font-heading font-bold text-foreground truncate max-w-[300px] sm:max-w-md">
            {title}
          </h1>
          <p className="text-xs text-foreground/50 mt-0.5">
            {answeredCount} of {total} answered
            {allAnswered && ' — Ready to submit!'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Timer */}
          {timeLimitMinutes && timeLimitMinutes > 0 && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-300 ${
                isTimerLow
                  ? 'bg-destructive/15 text-destructive border-destructive/30 animate-pulse'
                  : 'bg-card text-foreground/60 border-border'
              }`}
            >
              <FiClock size={14} />
              {formatTime(timeRemaining)}
            </div>
          )}

          {/* Exit */}
          <button
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/50 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Progress bar — overall completion */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-foreground/40 mb-1.5">
          <span>Progress</span>
          <span>
            Question {currentIndex + 1} of {total}
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-2xl bg-card border border-border overflow-hidden mb-6">
        {/* Question header */}
        <div className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              Q{currentIndex + 1}
            </span>
            {selectedAnswer >= 0 && (
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <FiCheckCircle size={12} />
                Answered
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-semibold text-foreground leading-relaxed">
            {current.question}
          </h2>
        </div>

        {/* Options */}
        <div className="px-6 py-5 space-y-3">
          {current.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx
            const letter = String.fromCharCode(65 + idx) // A, B, C, D

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer group ${
                  isSelected
                    ? 'border-primary bg-primary/10 shadow-sm shadow-primary/10'
                    : 'border-border hover:border-primary/30 hover:bg-muted/50'
                }`}
              >
                {/* Letter badge */}
                <div
                  className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary text-white'
                      : 'bg-muted text-foreground/50 group-hover:bg-primary/10 group-hover:text-primary'
                  }`}
                >
                  {letter}
                </div>

                {/* Option text */}
                <span
                  className={`text-sm leading-relaxed ${
                    isSelected ? 'text-foreground font-medium' : 'text-foreground/70'
                  }`}
                >
                  {option}
                </span>

                {/* Check indicator */}
                {isSelected && (
                  <FiCheckCircle
                    size={18}
                    className="ml-auto flex-shrink-0 text-primary"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Navigation bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <FiChevronLeft size={16} />
          Previous
        </button>

        {/* Mini answer dots */}
        <div className="hidden sm:flex items-center gap-1.5">
          {answers.map((ans, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-6 h-6 rounded-lg text-[10px] font-bold transition-all duration-200 cursor-pointer ${
                idx === currentIndex
                  ? 'bg-primary text-white scale-110'
                  : ans >= 0
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-muted text-foreground/30 hover:bg-muted/80'
              }`}
              title={`Question ${idx + 1}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentIndex < total - 1 ? (
          <button
            onClick={goNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-all duration-200 cursor-pointer"
          >
            Next
            <FiChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={() => onSubmit(answers)}
            disabled={!allAnswered}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-white hover:opacity-90 border border-primary transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiSend size={15} />
            Submit Quiz
          </button>
        )}
      </div>

      {/* Keyboard hint */}
      <p className="text-center text-xs text-foreground/30 mt-6">
        Tip: Use keyboard shortcuts{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono text-[10px]">1</kbd>-
        <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono text-[10px]">4</kbd>{' '}
        for options and{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono text-[10px]">←</kbd>
        <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono text-[10px]">→</kbd>{' '}
        to navigate
      </p>

      {/* Time's up overlay */}
      {timeUp && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="rounded-2xl bg-card border border-border p-8 text-center max-w-sm mx-4 shadow-xl">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-destructive/10 mb-4">
              <FiAlertCircle size={28} className="text-destructive" />
            </div>
            <h2 className="text-lg font-bold text-foreground mb-2">Time&apos;s Up!</h2>
            <p className="text-sm text-foreground/60 mb-6">
              Your quiz has been automatically submitted with the answers you provided.
            </p>
            <span className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        </div>
      )}
    </div>
  )
}