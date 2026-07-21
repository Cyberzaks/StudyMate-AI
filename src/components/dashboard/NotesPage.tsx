/**
 * StudyMate AI — Notes Page
 *
 * Main container for the Notes Management module.
 * Acts as a state machine with six modes:
 *   - 'list'       : Browse/search/filter notes
 *   - 'create'     : Create a new note
 *   - 'view'       : View a note with Markdown rendering
 *   - 'edit'       : Edit an existing note
 *   - 'summarize'  : Split-screen view with note (left) + AI summary (right)
 *   - 'quiz'       : Inline quiz taking from note content
 *
 * Manages summarization and quiz generation lifecycles.
 */
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { generateSummary, generateQuiz } from '../../services/aiService'
import {
  createQuizSession,
  completeQuizSession,
} from '../../services/quizService'
import toast from 'react-hot-toast'
import type { NoteFormData } from './NoteEditor'
import type { Note } from './NotesList'
import NotesList from './NotesList'
import NoteEditor from './NoteEditor'
import NoteViewer from './NoteViewer'
import SummaryPanel from './SummaryPanel'
import ConfirmDialog from './ConfirmDialog'
import QuizTaking from '../quiz/QuizTaking'
import QuizResults from '../quiz/QuizResults'
import type { QuizQuestionData } from '../quiz/QuizTaking'

type PageMode = 'list' | 'create' | 'view' | 'edit' | 'summarize' | 'quiz'

export default function NotesPage() {
  const { user } = useAuth()

  const [mode, setMode] = useState<PageMode>('list')
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)

  // Summarization state
  const [summaryContent, setSummaryContent] = useState('')
  const [summarizing, setSummarizing] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionData[]>([])
  const [quizSessionId, setQuizSessionId] = useState<string | null>(null)
  const [quizUserAnswers, setQuizUserAnswers] = useState<number[]>([])
  const [quizStartTime, setQuizStartTime] = useState(0)
  const [quizTimeTaken, setQuizTimeTaken] = useState(0)
  const [generatingQuiz, setGeneratingQuiz] = useState(false)

  // Delete confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null)
  const [deleting, setDeleting] = useState(false)

  /** Fetch all notes for the current user */
  const fetchNotes = useCallback(async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false)
        .order('created_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (err) {
      console.error('Failed to fetch notes:', err)
      toast.error('Failed to load notes')
    } finally {
      setLoading(false)
    }
  }, [user])

  // Load notes on mount
  useEffect(() => {
    setLoading(true)
    fetchNotes()
  }, [fetchNotes])

  /** Save a new note */
  const handleCreate = async (data: NoteFormData) => {
    if (!user) return
    setSaving(true)
    try {
      const { error } = await supabase.from('notes').insert({
        title: data.title,
        content: data.content,
        tags: data.tags,
        user_id: user.id,
      })

      if (error) throw error

      toast.success('Note created!')
      await fetchNotes()
      setMode('list')
    } catch (err: any) {
      console.error('Failed to create note:', err)
      toast.error(err?.message || 'Failed to create note')
    } finally {
      setSaving(false)
    }
  }

  /** Update an existing note */
  const handleUpdate = async (data: NoteFormData) => {
    if (!user || !selectedNote) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('notes')
        .update({
          title: data.title,
          content: data.content,
          tags: data.tags,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedNote.id)
        .eq('user_id', user.id)

      if (error) throw error

      toast.success('Note updated!')
      await fetchNotes()
      const updated = notes.find((n) => n.id === selectedNote.id)
      if (updated) setSelectedNote(updated)
      setMode('view')
    } catch (err: any) {
      console.error('Failed to update note:', err)
      toast.error(err?.message || 'Failed to update note')
    } finally {
      setSaving(false)
    }
  }

  /** Delete a note */
  const handleDeleteConfirm = async () => {
    if (!user || !deleteTarget) return
    setDeleting(true)
    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('user_id', user.id)

      if (error) throw error

      toast.success('Note deleted')
      setDeleteTarget(null)
      setSelectedNote(null)
      await fetchNotes()
      setMode('list')
    } catch (err: any) {
      console.error('Failed to delete note:', err)
      toast.error(err?.message || 'Failed to delete note')
    } finally {
      setDeleting(false)
    }
  }

  /** Navigate to view mode */
  const handleSelectNote = (note: Note) => {
    setSelectedNote(note)
    setSummaryContent('')
    setMode('view')
  }

  /** Navigate to edit mode */
  const handleEdit = () => {
    setMode('edit')
  }

  /** Prompt delete confirmation */
  const handleDeleteRequest = () => {
    if (selectedNote) {
      setDeleteTarget(selectedNote)
    }
  }

  /** Go back to list */
  const handleBackToList = () => {
    setSelectedNote(null)
    setSummaryContent('')
    setSummarizing(false)
    setGeneratingQuiz(false)
    setQuizQuestions([])
    setQuizSessionId(null)
    setMode('list')
  }

  // ─── Summarization ───────────────────────────────────────

  /** Generate (or regenerate) an AI summary for the selected note */
  const handleSummarize = useCallback(async () => {
    if (!selectedNote) return

    if (abortRef.current) {
      abortRef.current.abort()
    }

    const controller = new AbortController()
    abortRef.current = controller

    setSummarizing(true)
    setSummaryContent('')
    setMode('summarize')

    try {
      const result = await generateSummary(
        selectedNote.title,
        selectedNote.content || '',
        controller.signal,
      )
      setSummaryContent(result)
    } catch (err: any) {
      if (err?.name === 'AbortError') return
      console.error('Summary generation failed:', err)
      toast.error('Failed to generate summary. Please try again.')
    } finally {
      setSummarizing(false)
    }
  }, [selectedNote])

  const handleRegenerate = useCallback(() => {
    handleSummarize()
  }, [handleSummarize])

  const handleSaveSummary = useCallback(async () => {
    if (!user || !selectedNote || !summaryContent) return

    try {
      const { error } = await supabase.from('summaries').insert({
        user_id: user.id,
        note_id: selectedNote.id,
        note_title: selectedNote.title,
        content: summaryContent,
      })

      if (error) throw error
      toast.success('Summary saved to history!')
    } catch (err: any) {
      console.error('Failed to save summary:', err)
      toast.error(err?.message || 'Failed to save summary')
    }
  }, [user, selectedNote, summaryContent])

  const handleCloseSummary = useCallback(() => {
    setSummaryContent('')
    setSummarizing(false)
    setMode('view')
  }, [])

  // ─── Quiz Generation ─────────────────────────────────────

  /** Generate quiz from the currently selected note */
  const handleGenerateQuiz = useCallback(async () => {
    if (!selectedNote || !selectedNote.content) {
      toast.error('This note has no content to generate a quiz from.')
      return
    }

    if (abortRef.current) {
      abortRef.current.abort()
    }

    const controller = new AbortController()
    abortRef.current = controller

    setGeneratingQuiz(true)

    try {
      const quizData = await generateQuiz(
        selectedNote.title,
        selectedNote.content,
        controller.signal,
      )

      if (!quizData.questions || quizData.questions.length === 0) {
        throw new Error('AI returned no questions')
      }

      const questions: QuizQuestionData[] = quizData.questions.map((q) => ({
        question: q.question,
        options: q.options as [string, string, string, string],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))

      setQuizQuestions(questions)
      setQuizStartTime(Date.now())

      // Save quiz session to DB
      const session = await createQuizSession(
        user!.id,
        quizData.title || selectedNote.title,
        questions.map((q) => ({
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        })),
      )

      if (session) {
        setQuizSessionId(session.id)
      }

      setMode('quiz')
    } catch (err: any) {
      if (err?.name === 'AbortError') return
      console.error('Quiz generation failed:', err)
      toast.error(err?.message || 'Failed to generate quiz. Please try again.')
    } finally {
      setGeneratingQuiz(false)
    }
  }, [selectedNote, user])

  /** Handle quiz submission from inline quiz */
  const handleQuizSubmit = useCallback(
    async (answers: number[]) => {
      if (!user || !quizSessionId) return

      setQuizUserAnswers(answers)
      setQuizTimeTaken(Math.round((Date.now() - quizStartTime) / 1000))

      // Calculate score
      let correct = 0
      for (let i = 0; i < answers.length; i++) {
        if (answers[i] === quizQuestions[i]?.correctAnswer) correct++
      }

      // Save answers to DB
      try {
        const { data: questions } = await supabase
          .from('quiz_questions')
          .select('id')
          .eq('quiz_session_id', quizSessionId)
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

        await completeQuizSession(quizSessionId, correct)
      } catch (err) {
        console.error('Failed to save quiz answers:', err)
      }
    },
    [user, quizSessionId, quizQuestions, quizStartTime],
  )

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  // ─── Render ──────────────────────────────────────────────

  switch (mode) {
    case 'create':
      return (
        <NoteEditor
          onSave={handleCreate}
          onCancel={handleBackToList}
          saving={saving}
        />
      )

    case 'view':
      if (!selectedNote) {
        setMode('list')
        return null
      }
      return (
        <>
          <NoteViewer
            note={selectedNote}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
            onBack={handleBackToList}
            onSummarize={handleSummarize}
            isSummarizing={summarizing}
            onGenerateQuiz={handleGenerateQuiz}
            isGeneratingQuiz={generatingQuiz}
          />
          <ConfirmDialog
            open={!!deleteTarget}
            title="Delete Note"
            message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
            confirmLabel="Delete"
            variant="danger"
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeleteTarget(null)}
            loading={deleting}
          />
        </>
      )

    case 'summarize':
      if (!selectedNote) {
        setMode('list')
        return null
      }
      return (
        <>
          <div className="flex flex-col lg:flex-row gap-0 h-[calc(100vh-10rem)]">
            <div className="lg:w-1/2 overflow-y-auto pr-0 lg:pr-4 pb-4 lg:pb-0 custom-scrollbar">
              <NoteViewer
                note={selectedNote}
                onEdit={handleEdit}
                onDelete={handleDeleteRequest}
                onBack={handleBackToList}
                onSummarize={handleSummarize}
                isSummarizing={summarizing}
                isSplitView
              />
            </div>

            <div className="lg:w-1/2 bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
              <SummaryPanel
                noteTitle={selectedNote.title}
                summary={summaryContent}
                isLoading={summarizing}
                onRegenerate={handleRegenerate}
                onSave={handleSaveSummary}
                onClose={handleCloseSummary}
              />
            </div>
          </div>

          <ConfirmDialog
            open={!!deleteTarget}
            title="Delete Note"
            message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
            confirmLabel="Delete"
            variant="danger"
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeleteTarget(null)}
            loading={deleting}
          />
        </>
      )

    case 'quiz':
      if (!selectedNote) {
        setMode('list')
        return null
      }
      return (
        <>
          <button
            onClick={() => setMode('view')}
            className="inline-flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer mb-6"
          >
            Back to note
          </button>
          <QuizTaking
            title={selectedNote.title}
            questions={quizQuestions}
            onSubmit={handleQuizSubmit}
            onCancel={() => setMode('view')}
            timeLimitMinutes={0}
          />
        </>
      )

    case 'edit':
      if (!selectedNote) {
        setMode('list')
        return null
      }
      return (
        <NoteEditor
          initialData={{
            title: selectedNote.title,
            content: selectedNote.content || '',
            tags: selectedNote.tags || [],
          }}
          onSave={handleUpdate}
          onCancel={() => setMode('view')}
          saving={saving}
        />
      )

    case 'list':
    default:
      return (
        <NotesList
          notes={notes}
          loading={loading}
          onCreate={() => setMode('create')}
          onSelect={handleSelectNote}
        />
      )
  }
}
