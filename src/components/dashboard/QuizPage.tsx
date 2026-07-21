/**
 * StudyMate AI — Quiz Generator Page
 *
 * Main quiz hub with four modes:
 *   - 'generate' : Choose a note or topic to generate a quiz from
 *   - 'taking'   : Take the quiz (progress bar, timer, questions)
 *   - 'results'  : View results (score, grade, review mode)
 *   - 'history'  : Browse past quiz sessions
 *
 * Uses the real `aiService` ( AI API via Edge Function) for generation
 * and `quizService` for Supabase persistence.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { generateQuiz } from '../../services/aiService'
import {
  createQuizSession,
  submitAnswer,
  completeQuizSession,
} from '../../services/quizService'
import type { QuizQuestionData } from '../../components/quiz/QuizTaking'
import toast from 'react-hot-toast'
import QuizTaking from '../../components/quiz/QuizTaking'
import QuizResults from '../../components/quiz/QuizResults'
import QuizHistoryPage from '../../components/quiz/QuizHistory'
import {
  FiFileText,
  FiZap,
  FiClock,
  FiSearch,
  FiArrowRight,
  FiPlus,
} from 'react-icons/fi'
import { RiHistoryLine } from 'react-icons/ri'
import type { Note } from './NotesList'

type QuizMode = 'generate' | 'taking' | 'results' | 'history'

// ─── Loading animation for quiz generation ───────────────────

const QUIZ_STEPS = [
  'Reading your study material…',
  'Identifying key concepts…',
  'Crafting questions…',
  'Randomizing answer positions…',
  'Finalizing your quiz…',
]

function QuizLoadingAnimation() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= QUIZ_STEPS.length - 1) {
          clearInterval(interval)
          return s
        }
        return s + 1
      })
    }, 900)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6">
      {/* Animated graphic */}
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-500/20 to-primary/20 animate-pulse flex items-center justify-center">
          <FiZap size={36} className="text-amber-400" />
        </div>
        <div className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-amber-400/60 animate-ping" />
        <div
          className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-primary/60 animate-ping"
          style={{ animationDelay: '0.3s' }}
        />
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-foreground/60 font-medium">Generating quiz</span>
          <span className="text-xs text-foreground/40">
            {Math.min(Math.round(((step + 1) / QUIZ_STEPS.length) * 100), 100)}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary transition-all duration-500 ease-out"
            style={{ width: `${Math.min(((step + 1) / QUIZ_STEPS.length) * 100, 100)}%` }}
          />
        </div>
      </div>

      <p className="text-sm text-foreground/60 animate-pulse">{QUIZ_STEPS[step]}</p>
    </div>
  )
}

// ─── Quiz Generator Component ───────────────────────────────

function QuizGenerator({ onStartQuiz, onViewHistory }: {
  onStartQuiz: (title: string, questions: QuizQuestionData[]) => void
  onViewHistory: () => void
}) {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [topicInput, setTopicInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  // Fetch user's notes
  useEffect(() => {
    if (!user) return
    const fetchNotes = async () => {
      try {
        const { data, error } = await supabase
          .from('notes')
          .select('id, title, content, created_at')
          .eq('user_id', user.id)
          .eq('is_archived', false)
          .order('created_at', { ascending: false })
          .limit(20)

        if (error) throw error
        setNotes(data || [])
      } catch (err) {
        console.error('Failed to fetch notes:', err)
      } finally {
        setLoadingNotes(false)
      }
    }
    fetchNotes()
  }, [user])

  // Cleanup on unmount
  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  /** Generate quiz from selected note or entered topic */
  const handleGenerate = useCallback(async () => {
    // Validate
    if (!selectedNote && !topicInput.trim()) {
      toast.error('Select a note or enter a topic')
      return
    }

    // Abort previous generation
    if (abortRef.current) {
      abortRef.current.abort()
    }

    const controller = new AbortController()
    abortRef.current = controller

    setGenerating(true)

    try {
      const title = selectedNote?.title || topicInput.trim()
      const content = selectedNote?.content || topicInput.trim()

      const quizData = await generateQuiz(title, content, controller.signal)

      if (!quizData.questions || quizData.questions.length === 0) {
        throw new Error('AI returned no questions')
      }

      // Transform to QuizQuestionData format
      const questions: QuizQuestionData[] = quizData.questions.map((q) => ({
        question: q.question,
        options: q.options as [string, string, string, string],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))

      onStartQuiz(quizData.title, questions)
    } catch (err: any) {
      if (err?.name === 'AbortError') return
      console.error('Quiz generation failed:', err)
      toast.error(err?.message || 'Failed to generate quiz. Please try again.')
    } finally {
      setGenerating(false)
    }
  }, [selectedNote, topicInput, onStartQuiz])

  if (generating) {
    return <QuizLoadingAnimation />
  }

  return (
    <div className="w-full animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-heading font-bold">Quiz Generator</h1>
          <p className="text-foreground/60 mt-1 text-sm">
            Create a 10-question multiple choice quiz from your notes or any topic.
          </p>
        </div>
        <button
          onClick={onViewHistory}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-card border border-border text-foreground/60 hover:text-foreground hover:border-primary/30 transition-all duration-200 cursor-pointer"
        >
          <RiHistoryLine size={15} />
          View History
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Note selection */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="px-6 pt-5 pb-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FiFileText size={15} className="text-primary" />
                Select from your notes
              </h2>
            </div>

            <div className="p-4 max-h-80 overflow-y-auto custom-scrollbar">
              {loadingNotes ? (
                <div className="flex items-center justify-center py-8">
                  <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : notes.length > 0 ? (
                <div className="space-y-2">
                  {notes.map((note) => (
                    <button
                      key={note.id}
                      onClick={() => {
                        setSelectedNote(note)
                        setTopicInput('')
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selectedNote?.id === note.id
                          ? 'border-primary bg-primary/10 shadow-sm shadow-primary/10'
                          : 'border-border hover:border-primary/30 hover:bg-muted/50'
                      }`}
                    >
                      <p className="text-sm font-medium text-foreground truncate">
                        {note.title}
                      </p>
                      <p className="text-xs text-foreground/40 mt-1 line-clamp-1">
                        {note.content?.replace(/[#*_`~\[\]]/g, '').slice(0, 80) || 'No content'}
                        {note.content && note.content.length > 80 ? '…' : ''}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-foreground/40 text-center py-8">
                  No notes yet. Create a note first, or enter a topic below.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Topic input + Generate button */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-card border border-border p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <FiSearch size={15} className="text-primary" />
              Or enter a topic
            </h2>

            <textarea
              value={topicInput}
              onChange={(e) => {
                setTopicInput(e.target.value)
                if (e.target.value) setSelectedNote(null)
              }}
              placeholder="e.g., Photosynthesis, World War II, Calculus derivatives…"
              rows={4}
              className="w-full px-3.5 py-3 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-colors duration-200 resize-none"
            />

            {selectedNote && (
              <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                <p className="text-xs text-foreground/50">Selected note:</p>
                <p className="text-sm font-medium text-primary mt-0.5">
                  {selectedNote.title}
                </p>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={(!selectedNote && !topicInput.trim()) || generating}
              className="w-full mt-4 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiZap size={17} />
              Generate Quiz
              <FiArrowRight size={16} />
            </button>

            {/* Options */}
            <div className="mt-4 space-y-2">
              <label className="flex items-center gap-2.5 text-xs text-foreground/50">
                <FiClock size={13} />
                <span>Optional timer:</span>
                <select className="bg-background border border-border rounded-lg px-2 py-1 text-xs text-foreground focus:outline-none focus:border-primary/50">
                  <option value="0">No timer</option>
                  <option value="5">5 minutes</option>
                  <option value="10">10 minutes</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Quick info */}
      <div className="mt-6 rounded-xl bg-card border border-border p-4">
        <p className="text-xs text-foreground/40 text-center">
          Your quiz will be generated using AI based on the selected note content or topic.
          10 multiple-choice questions with 4 options each. Keyboard shortcuts supported during the quiz.
        </p>
      </div>
    </div>
  )
}

// ─── Main QuizPage Component ─────────────────────────────────

export default function QuizPage() {
  const { user } = useAuth()
  const [mode, setMode] = useState<QuizMode>('generate')

  // Quiz state
  const [quizTitle, setQuizTitle] = useState('')
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionData[]>([])
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [userAnswers, setUserAnswers] = useState<number[]>([])
  const [startTime, setStartTime] = useState<number>(0)
  const [timeTaken, setTimeTaken] = useState(0)
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(0)

  /** Called when quiz generation succeeds */
  const handleStartQuiz = useCallback(
    async (title: string, questions: QuizQuestionData[]) => {
      if (!user) return

      setQuizTitle(title)
      setQuizQuestions(questions)
      setStartTime(Date.now())

      // Save the quiz to database
      const session = await createQuizSession(
        user.id,
        title,
        questions.map((q) => ({
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        })),
      )

      if (session) {
        setSessionId(session.id)
      }

      setMode('taking')
    },
    [user],
  )

  /** Called when user submits their answers */
  const handleSubmitQuiz = useCallback(
    async (answers: number[]) => {
      if (!user || !sessionId) return

      setUserAnswers(answers)
      setTimeTaken(Math.round((Date.now() - startTime) / 1000))

      // Calculate score
      let correct = 0
      for (let i = 0; i < answers.length; i++) {
        const isCorrect = answers[i] === quizQuestions[i]?.correctAnswer
        if (isCorrect) correct++
      }

      // Save answers to DB
      try {
        // Get the questions for this session
        const { data: questions } = await supabase
          .from('quiz_questions')
          .select('id, correct_answer')
          .eq('quiz_session_id', sessionId)
          .order('order_index', { ascending: true })

        if (questions) {
          for (let i = 0; i < questions.length; i++) {
            const q = questions[i]
            const options = quizQuestions[i]?.options || []
            const userAnswerText = options[answers[i]] || ''
            const isCorrect = answers[i] === quizQuestions[i]?.correctAnswer

            await supabase
              .from('quiz_questions')
              .update({
                user_answer: userAnswerText,
                is_correct: isCorrect,
              })
              .eq('id', q.id)
          }
        }

        // Complete the session
        await completeQuizSession(sessionId, correct)
      } catch (err) {
        console.error('Failed to save quiz answers:', err)
      }

      setMode('results')
    },
    [user, sessionId, quizQuestions, startTime],
  )

  /** Retry the same quiz */
  const handleRetry = useCallback(() => {
    setUserAnswers([])
    setStartTime(Date.now())
    setSessionId(null)
    setMode('taking')
  }, [])

  /** Generate a new quiz */
  const handleNewQuiz = useCallback(() => {
    setQuizTitle('')
    setQuizQuestions([])
    setUserAnswers([])
    setSessionId(null)
    setStartTime(0)
    setTimeTaken(0)
    setMode('generate')
  }, [])

  // Render based on mode
  switch (mode) {
    case 'taking':
      return (
        <QuizTaking
          title={quizTitle}
          questions={quizQuestions}
          onSubmit={handleSubmitQuiz}
          onCancel={handleNewQuiz}
          timeLimitMinutes={timeLimitMinutes}
        />
      )

    case 'results':
      return (
        <QuizResults
          title={quizTitle}
          questions={quizQuestions}
          userAnswers={userAnswers}
          timeTaken={timeTaken}
          onRetry={handleRetry}
          onNewQuiz={handleNewQuiz}
          onBackToHistory={() => setMode('history')}
        />
      )

    case 'history':
      return (
        <QuizHistoryPage
          onNewQuiz={handleNewQuiz}
          onBack={() => setMode('generate')}
        />
      )

    case 'generate':
    default:
      return (
        <QuizGenerator
          onStartQuiz={handleStartQuiz}
          onViewHistory={() => setMode('history')}
        />
      )
  }
}
