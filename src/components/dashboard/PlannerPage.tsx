/**
 * StudyMate AI — Premium AI Study Planner
 *
 * A full-featured study planner that:
 *  - Lets users configure a plan (note, exam date, duration, intensity, goal)
 *  - Generates an AI-powered plan via the existing Edge Function
 *  - Displays beautiful daily cards with topics, tasks, time, revision, questions, motivation
 *  - Progress tracking with checkboxes and percentage
 *  - Calendar and Timeline views
 *  - Export to PDF, Word (.docx), Markdown, Print
 *  - Save plans to Supabase
 *  - Regenerate / Load saved plans
 */

import ExportDropdown from './ExportDropdown'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../supabase/client'
import {
  generateStudyPlan,
  savePlan,
  loadPlans,
  deletePlan,
  toggleSessionComplete,
} from '../../services/plannerService'
import type {
  PlanConfig,
  GeneratedPlan,
  StudyPlanDay,
  SavedPlan,
  SavedSession,
} from '../../services/plannerService'
import {
  FiCalendar,
  FiClock,
  FiTarget,
  FiSliders,
  FiZap,
  FiCheckCircle,
  FiCircle,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSave,
  FiTrash2,
  FiList,
  FiGrid,
  FiArrowLeft,
  FiStar,
  FiSun,
  FiMessageCircle,
  FiFileText,
  FiExternalLink,
  FiInfo,
  FiBarChart2,
  FiCheck,
  FiX,
} from 'react-icons/fi'
import toast from 'react-hot-toast'

// ─── Types ───────────────────────────────────────────────────

type ViewMode = 'cards' | 'timeline' | 'calendar'
type Intensity = 'Light' | 'Moderate' | 'Intensive'

// ─── Stub Note type (matches DB) ────────────────────────────

interface Note {
  id: string
  title: string
  subject: string | null
  content: string | null
}

// ─── Helper ──────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

function daysUntil(dateStr: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(dateStr + 'T00:00:00')
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}


function getIntensityLabel(i: Intensity): { icon: string; desc: string } {
  switch (i) {
    case 'Light': return { icon: '\u2600\uFE0F', desc: 'Relaxed pace, shorter sessions, plenty of review' }
    case 'Moderate': return { icon: '\u26A1', desc: 'Balanced schedule with regular progress' }
    case 'Intensive': return { icon: '\U0001F525', desc: 'Fast-paced, longer sessions, advanced topics early' }
  }
}

// ─── Main Component ─────────────────────────────────────────

export default function PlannerPage() {
  const { user } = useAuth()

  // ── State ──
  const [mode, setMode] = useState<'config' | 'plan'>('config')
  const [notes, setNotes] = useState<Note[]>([])
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([])
  const [showSavedPlans, setShowSavedPlans] = useState(false)

  // Config state
  const [selectedNoteId, setSelectedNoteId] = useState('')
  const [examDate, setExamDate] = useState('')
  const [duration, setDuration] = useState<14 | 7 | 30 | 0>(14)
  const [customDays, setCustomDays] = useState('21')
  const [dailyHours, setDailyHours] = useState(2)
  const [intensity, setIntensity] = useState<Intensity>('Moderate')
  const [learningGoal, setLearningGoal] = useState('')

  // Plan state
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState<Record<number, boolean>>({})
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [activeDay, setActiveDay] = useState(1)
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loadingSavedData, setLoadingSavedData] = useState(false)

  const abortRef = useRef<AbortController | null>(null)

  // ── Load notes on mount ──
  useEffect(() => {
    if (!user) return
    ;(async () => {
      setLoadingNotes(true)
      const { data, error } = await supabase
        .from('notes')
        .select('id, title, subject, content')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
      if (!error && data) setNotes(data)
      setLoadingNotes(false)
    })()
  }, [user])

  // ── Load saved plans ──
  const fetchSavedPlans = useCallback(async () => {
    if (!user) return
    setLoadingSavedData(true)
    const plans = await loadPlans(user.id)
    setSavedPlans(plans)
    setLoadingSavedData(false)
  }, [user])

  useEffect(() => {
    fetchSavedPlans()
  }, [fetchSavedPlans])

  // ── Get note content ──
  const selectedNote = notes.find((n) => n.id === selectedNoteId)

  // ── Generate Plan ──
  const handleGenerate = async () => {
    if (!selectedNote) {
      toast.error('Please select a note')
      return
    }
    if (!examDate) {
      toast.error('Please select an exam date')
      return
    }
    if (!learningGoal.trim()) {
      toast.error('Please enter a learning goal')
      return
    }

    const actualDays = duration === 0 ? Math.max(1, parseInt(customDays) || 21) : duration

    // Check exam is far enough
    const examDays = daysUntil(examDate)
    if (examDays < actualDays) {
      toast.error(`Exam is only ${examDays} days away but plan needs ${actualDays} days. Adjust duration.`)
      return
    }

    setGenerating(true)
    setGeneratedPlan(null)
    setProgress({})
    setActiveDay(1)
    setSavedPlanId(null)

    abortRef.current = new AbortController()

    const config: PlanConfig = {
      noteTitle: selectedNote.title,
      noteContent: selectedNote.content || '',
      subject: selectedNote.subject || selectedNote.title,
      examDate,
      durationDays: actualDays,
      dailyHours,
      intensity,
      learningGoal: learningGoal.trim(),
    }

    try {
      const plan = await generateStudyPlan(config, abortRef.current.signal)
      setGeneratedPlan(plan)
      setMode('plan')
      toast.success('Study plan generated!')
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        toast('Generation cancelled')
      } else {
        toast.error(err instanceof Error ? err.message : 'Failed to generate plan')
      }
    } finally {
      setGenerating(false)
      abortRef.current = null
    }
  }

  // ── Cancel generation ──
  const handleCancel = () => {
    abortRef.current?.abort()
  }

  // ── Regenerate ──
  const handleRegenerate = () => {
    setMode('config')
    setGeneratedPlan(null)
  }

  // ── Save to Supabase ──
  const handleSave = async () => {
    if (!user || !generatedPlan) return
    setSaving(true)

    const actualDays = duration === 0 ? Math.max(1, parseInt(customDays) || 21) : duration
    const startDate = new Date()
    startDate.setDate(startDate.getDate() + 1)
    const endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + actualDays - 1)

    const id = await savePlan(
      user.id,
      generatedPlan,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0],
    )

    if (id) {
      setSavedPlanId(id)
      toast.success('Plan saved!')
      fetchSavedPlans()
    } else {
      toast.error('Failed to save plan')
    }
    setSaving(false)
  }

  // ── Load a saved plan back into view ──
  const handleLoadSavedPlan = (saved: SavedPlan) => {
    // Convert saved plan + sessions back to GeneratedPlan
    const days: StudyPlanDay[] = saved.sessions.map((s, i) => {
      let notesData: Record<string, unknown> = {}
      try {
        if (s.notes) notesData = JSON.parse(s.notes)
      } catch { /* noop */ }

      return {
        day: i + 1,
        date: s.scheduled_date || '',
        topics: s.topic ? s.topic.split(', ').filter(Boolean) : ['Study Session'],
        tasks: Array.isArray(notesData.tasks) ? notesData.tasks as string[] : [`Complete ${s.title}`],
        estimatedMinutes: s.duration_minutes || 60,
        revisionReminder: (notesData.revisionReminder as string) || '',
        practiceQuestions: Array.isArray(notesData.practiceQuestions) ? notesData.practiceQuestions as string[] : [],
        motivationTip: (notesData.motivationTip as string) || 'Keep going!',
      }
    })

    const plan: GeneratedPlan = {
      title: saved.title,
      goal: saved.description || '',
      totalDays: days.length,
      dailyHours: days.length > 0 ? Math.round(days.reduce((a, d) => a + d.estimatedMinutes, 0) / days.length / 60) : 2,
      intensity: 'Moderate',
      days,
    }

    setGeneratedPlan(plan)
    setSavedPlanId(saved.id)

    // Restore progress from saved sessions
    const restoredProgress: Record<number, boolean> = {}
    saved.sessions.forEach((s, i) => {
      if (s.is_completed) restoredProgress[i + 1] = true
    })
    setProgress(restoredProgress)
    setActiveDay(1)
    setViewMode('cards')
    setMode('plan')
    setShowSavedPlans(false)
    toast.success(`Loaded: ${saved.title}`)
  }

  // ── Delete saved plan ──
  const handleDeletePlan = async (planId: string) => {
    const ok = await deletePlan(planId)
    if (ok) {
      toast.success('Plan deleted')
      fetchSavedPlans()
    } else {
      toast.error('Failed to delete plan')
    }
  }

  // ── Toggle day progress ──
  const handleToggleDay = async (day: number) => {
    const newProgress = { ...progress, [day]: !progress[day] }
    setProgress(newProgress)

    // Sync to Supabase if saved
    if (savedPlanId) {
      const saved = savedPlans.find((p) => p.id === savedPlanId)
      const session = saved?.sessions[day - 1]
      if (session) {
        await toggleSessionComplete(session.id, !!newProgress[day])
      }
    }
  }
  // ── User name ──
  const userName = user?.user_metadata?.full_name as string | undefined

  // ── Export state (passed to ExportDropdown) ──

  // ── Completion percentage ──
  const totalDays = generatedPlan?.days.length || 0
  const completedDays = Object.values(progress).filter(Boolean).length
  const percentComplete = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0

  // ── Render ──
  return (
    <div className="w-full">
      {/* Page Header */}
      {mode === 'config' ? (
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Study Planner</h1>
            <p className="text-foreground/60 mt-1">
              Create a personalized AI study plan tailored to your exam
            </p>
          </div>
          {savedPlans.length > 0 && (
            <button
              onClick={() => setShowSavedPlans(!showSavedPlans)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm text-foreground/70 hover:text-foreground hover:border-primary/30 transition-all duration-200 cursor-pointer"
            >
              <FiList size={16} />
              Saved Plans ({savedPlans.length})
            </button>
          )}
        </div>
      ) : (
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={handleRegenerate}
            className="p-2 rounded-lg text-foreground/50 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
            title="Back to config"
          >
            <FiArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-heading font-bold">
              {generatedPlan?.title || 'Study Plan'}
            </h1>
            <p className="text-sm text-foreground/50">
              {generatedPlan?.goal}
            </p>
          </div>
        </div>
      )}

      {/* ─── Saved Plans Panel ─── */}
      {showSavedPlans && mode === 'config' && (
        <SavedPlansPanel
          plans={savedPlans}
          loading={loadingSavedData}
          onLoad={handleLoadSavedPlan}
          onDelete={handleDeletePlan}
          onClose={() => setShowSavedPlans(false)}
        />
      )}

      {/* ─── Config Mode ─── */}
      {mode === 'config' && !showSavedPlans && (
        <ConfigPanel
          notes={notes}
          loadingNotes={loadingNotes}
          selectedNoteId={selectedNoteId}
          onSelectNote={setSelectedNoteId}
          examDate={examDate}
          onExamDateChange={setExamDate}
          duration={duration}
          onDurationChange={setDuration}
          customDays={customDays}
          onCustomDaysChange={setCustomDays}
          dailyHours={dailyHours}
          onDailyHoursChange={setDailyHours}
          intensity={intensity}
          onIntensityChange={setIntensity}
          learningGoal={learningGoal}
          onLearningGoalChange={setLearningGoal}
          generating={generating}
          onGenerate={handleGenerate}
          onCancel={handleCancel}
        />
      )}

      {/* ─── Plan Mode ─── */}
      {mode === 'plan' && generatedPlan && (
        <>
          {/* Progress bar + actions bar */}
          <div className="rounded-xl bg-card border border-border p-4 sm:p-5 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              {/* Progress */}
              <div className="flex-1 w-full sm:w-auto">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-foreground/60">
                    Progress
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {completedDays}/{totalDays} days ({percentComplete}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700 ease-out"
                    style={{ width: `${percentComplete}%` }}
                  />
                </div>
              </div>

              {/* View switcher */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-muted">
                {(['cards', 'timeline', 'calendar'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setViewMode(v)}
                    className={`p-2 rounded-md transition-all duration-200 cursor-pointer ${
                      viewMode === v
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-foreground/40 hover:text-foreground'
                    }`}
                    title={v.charAt(0).toUpperCase() + v.slice(1)}
                  >
                    {v === 'cards' ? <FiGrid size={16} /> : v === 'timeline' ? <FiList size={16} /> : <FiCalendar size={16} />}
                  </button>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  disabled={saving || !!savedPlanId}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/15 text-primary hover:bg-primary/25 disabled:opacity-40 transition-all duration-200 cursor-pointer"
                >
                  <FiSave size={14} />
                  {savedPlanId ? 'Saved' : saving ? 'Saving…' : 'Save'}
                </button>
                <ExportDropdown
                  plan={generatedPlan}
                  progress={progress}
                  userName={userName}
                />
                <button
                  onClick={handleRegenerate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/50 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
                  title="Regenerate"
                >
                  <FiRefreshCw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* View content */}
          {viewMode === 'cards' && (
            <DayCardsView
              days={generatedPlan.days}
              progress={progress}
              onToggleDay={handleToggleDay}
              activeDay={activeDay}
              onSetActiveDay={setActiveDay}
              totalDays={totalDays}
              percentComplete={percentComplete}
            />
          )}
          {viewMode === 'timeline' && (
            <TimelineView
              days={generatedPlan.days}
              progress={progress}
              onToggleDay={handleToggleDay}
            />
          )}
          {viewMode === 'calendar' && (
            <CalendarView
              days={generatedPlan.days}
              progress={progress}
              onToggleDay={handleToggleDay}
            />
          )}
        </>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  CONFIG PANEL
// ═══════════════════════════════════════════════════════════

interface ConfigPanelProps {
  notes: Note[]
  loadingNotes: boolean
  selectedNoteId: string
  onSelectNote: (id: string) => void
  examDate: string
  onExamDateChange: (d: string) => void
  duration: 7 | 14 | 30 | 0
  onDurationChange: (d: 7 | 14 | 30 | 0) => void
  customDays: string
  onCustomDaysChange: (d: string) => void
  dailyHours: number
  onDailyHoursChange: (h: number) => void
  intensity: Intensity
  onIntensityChange: (i: Intensity) => void
  learningGoal: string
  onLearningGoalChange: (g: string) => void
  generating: boolean
  onGenerate: () => void
  onCancel: () => void
}

function ConfigPanel({
  notes, loadingNotes, selectedNoteId, onSelectNote,
  examDate, onExamDateChange,
  duration, onDurationChange, customDays, onCustomDaysChange,
  dailyHours, onDailyHoursChange,
  intensity, onIntensityChange,
  learningGoal, onLearningGoalChange,
  generating, onGenerate, onCancel,
}: ConfigPanelProps) {
  const durationOptions: { label: string; value: 7 | 14 | 30 | 0 }[] = [
    { label: '7 days', value: 7 },
    { label: '14 days', value: 14 },
    { label: '30 days', value: 30 },
    { label: 'Custom', value: 0 },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left: Form */}
      <div className="lg:col-span-3 space-y-5">
        {/* Note Selector */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h2 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
            <FiFileText size={16} className="text-primary" />
            Study Material
          </h2>

          <div>
            <label className="block text-xs font-medium text-foreground/50 mb-1.5">
              Select a Note
            </label>
            <select
              value={selectedNoteId}
              onChange={(e) => onSelectNote(e.target.value)}
              disabled={loadingNotes || generating}
              className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200 appearance-none cursor-pointer"
            >
              <option value="">
                {loadingNotes ? 'Loading notes…' : 'Choose a note…'}
              </option>
              {notes.map((note) => (
                <option key={note.id} value={note.id}>
                  {note.title}{note.subject ? ` (${note.subject})` : ''}
                </option>
              ))}
            </select>
            {selectedNoteId && (
              <p className="mt-1.5 text-xs text-foreground/40 truncate">
                {(notes.find((n) => n.id === selectedNoteId)?.content?.length || 0).toLocaleString()} characters
              </p>
            )}
          </div>
        </div>

        {/* Schedule */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h2 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
            <FiCalendar size={16} className="text-primary" />
            Schedule
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1.5">
                Exam Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => onExamDateChange(e.target.value)}
                disabled={generating}
                min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200"
              />
              {examDate && (
                <p className="mt-1 text-xs text-foreground/40">
                  {daysUntil(examDate)} days until exam
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1.5">
                Study Duration
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {durationOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onDurationChange(opt.value)}
                    disabled={generating}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                      duration === opt.value
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-muted text-foreground/60 hover:text-foreground border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {duration === 0 && (
                <div className="mt-2">
                  <input
                    type="number"
                    value={customDays}
                    onChange={(e) => onCustomDaysChange(e.target.value)}
                    disabled={generating}
                    min="1"
                    max="365"
                    placeholder="Number of days"
                    className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Study Preferences */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h2 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
            <FiSliders size={16} className="text-primary" />
            Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Daily hours */}
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1.5">
                Daily Study Hours: {dailyHours}h
              </label>
              <input
                type="range"
                min="0.5"
                max="8"
                step="0.5"
                value={dailyHours}
                onChange={(e) => onDailyHoursChange(parseFloat(e.target.value))}
                disabled={generating}
                className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer accent-primary
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <div className="flex justify-between text-xs text-foreground/30 mt-0.5">
                <span>0.5h</span>
                <span>8h</span>
              </div>
            </div>

            {/* Intensity */}
            <div>
              <label className="block text-xs font-medium text-foreground/50 mb-1.5">
                Study Intensity
              </label>
              <div className="flex gap-1.5">
                {(['Light', 'Moderate', 'Intensive'] as const).map((i) => (
                  <button
                    key={i}
                    onClick={() => onIntensityChange(i)}
                    disabled={generating}
                    className={`flex-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                      intensity === i
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-muted text-foreground/60 hover:text-foreground border border-transparent'
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-foreground/40">
                {getIntensityLabel(intensity).desc}
              </p>
            </div>
          </div>
        </div>

        {/* Learning Goal */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-3">
          <h2 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
            <FiTarget size={16} className="text-primary" />
            Learning Goal
          </h2>
          <textarea
            value={learningGoal}
            onChange={(e) => onLearningGoalChange(e.target.value)}
            disabled={generating}
            placeholder="e.g., Master cell division for my biology final exam. I want to understand mitosis, meiosis, and be able to explain the differences."
            rows={3}
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-foreground text-sm placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200 resize-none"
          />
        </div>

        {/* Generate button */}
        <div className="flex gap-3">
          <button
            onClick={onGenerate}
            disabled={generating || !selectedNoteId || !examDate || !learningGoal.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating Plan…
              </>
            ) : (
              <>
                <FiZap size={18} />
                Generate Study Plan
              </>
            )}
          </button>
          {generating && (
            <button
              onClick={onCancel}
              className="px-4 py-3 rounded-xl bg-destructive/15 text-destructive font-medium text-sm hover:bg-destructive/25 transition-all duration-200 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Right: Preview / Info */}
      <div className="lg:col-span-2">
        <div className="rounded-xl bg-card border border-border p-5 lg:sticky lg:top-24 space-y-4">
          <h2 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2">
            <FiInfo size={16} className="text-primary" />
            Plan Summary
          </h2>

          <div className="space-y-3">
            <SummaryRow
              icon={FiFileText}
              label="Note"
              value={notes.find((n) => n.id === selectedNoteId)?.title || 'Not selected'}
            />
            <SummaryRow
              icon={FiCalendar}
              label="Exam"
              value={examDate ? `${formatDate(examDate)} (${daysUntil(examDate)}d)` : 'Not set'}
            />
            <SummaryRow
              icon={FiClock}
              label="Duration"
              value={duration === 0 ? `${customDays} days` : `${duration} days`}
            />
            <SummaryRow
              icon={FiSun}
              label="Daily"
              value={`${dailyHours}h / day`}
            />
            <SummaryRow
              icon={FiBarChart2}
              label="Intensity"
              value={intensity}
            />
          </div>

          {/* Quick stats */}
          {selectedNoteId && examDate && (
            <div className="pt-3 border-t border-border">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-lg font-bold text-primary">
                    {duration === 0 ? customDays : duration}
                  </p>
                  <p className="text-xs text-foreground/40">Study Days</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-lg font-bold text-accent">
                    ~{((duration === 0 ? parseInt(customDays) || 14 : duration) * dailyHours).toFixed(0)}h
                  </p>
                  <p className="text-xs text-foreground/40">Total Hours</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Summary Row ──

function SummaryRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
        <Icon size={14} className="text-foreground/50" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-foreground/40">{label}</p>
        <p className="text-sm text-foreground truncate">{value || '—'}</p>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  SAVED PLANS PANEL
// ═══════════════════════════════════════════════════════════

function SavedPlansPanel({
  plans, loading, onLoad, onDelete, onClose,
}: {
  plans: SavedPlan[]
  loading: boolean
  onLoad: (p: SavedPlan) => void
  onDelete: (id: string) => void
  onClose: () => void
}) {
  return (
    <div className="rounded-xl bg-card border border-border p-5 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-heading font-semibold">Saved Plans</h2>
        <button
          onClick={onClose}
          className="p-1 rounded text-foreground/40 hover:text-foreground transition-colors duration-200 cursor-pointer"
        >
          <FiX size={18} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : plans.length === 0 ? (
        <p className="text-sm text-foreground/40 text-center py-8">No saved plans yet</p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
          {plans.map((p) => {
            const completed = p.sessions.filter((s) => s.is_completed).length
            const total = p.sessions.length
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0
            return (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/70 transition-all duration-200 group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FiCalendar size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                  <p className="text-xs text-foreground/40">
                    {p.sessions.length} days · {pct}% complete
                    {p.start_date && ` · ${p.start_date}`}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => onLoad(p)}
                    className="p-1.5 rounded-lg text-foreground/40 hover:text-primary hover:bg-primary/10 transition-all duration-200 cursor-pointer"
                    title="Load plan"
                  >
                    <FiExternalLink size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(p.id)}
                    className="p-1.5 rounded-lg text-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer"
                    title="Delete plan"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  DAY CARDS VIEW
// ═══════════════════════════════════════════════════════════

function DayCardsView({
  days, progress, onToggleDay,
  activeDay, onSetActiveDay, totalDays, percentComplete,
}: {
  days: StudyPlanDay[]
  progress: Record<number, boolean>
  onToggleDay: (day: number) => void
  activeDay: number
  onSetActiveDay: (day: number) => void
  totalDays: number
  percentComplete: number
}) {
  // Day navigation
  const goNext = () => {
    if (activeDay < days.length) onSetActiveDay(activeDay + 1)
  }
  const goPrev = () => {
    if (activeDay > 1) onSetActiveDay(activeDay - 1)
  }

  const currentDay = days[activeDay - 1]
  if (!currentDay) return null

  return (
    <div className="space-y-6">
      {/* Day navigation mini-bar */}
      <div className="flex items-center justify-between rounded-xl bg-card border border-border px-4 py-2.5">
        <button
          onClick={goPrev}
          disabled={activeDay <= 1}
          className="p-1.5 rounded-lg text-foreground/40 hover:text-foreground hover:bg-muted disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
        >
          <FiChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">
            Day {activeDay} of {days.length}
          </span>
          <span className="text-xs text-foreground/40">
            {formatDate(currentDay.date)}
          </span>
        </div>
        <button
          onClick={goNext}
          disabled={activeDay >= days.length}
          className="p-1.5 rounded-lg text-foreground/40 hover:text-foreground hover:bg-muted disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
        >
          <FiChevronRight size={18} />
        </button>
      </div>

      {/* Day indicator dots */}
      <div className="flex gap-1 justify-center flex-wrap">
        {days.map((d) => {
          const isActive = d.day === activeDay
          const isDone = progress[d.day]
          return (
            <button
              key={d.day}
              onClick={() => onSetActiveDay(d.day)}
              className={`
                w-3 h-3 rounded-full transition-all duration-200 cursor-pointer
                ${isDone ? 'bg-accent' : isActive ? 'bg-primary' : 'bg-muted hover:bg-muted/70'}
                ${isActive ? 'ring-2 ring-primary/30 ring-offset-1 ring-offset-background' : ''}
              `}
              title={`Day ${d.day}`}
            />
          )
        })}
      </div>

      {/* Day Card */}
      <DayCard
        day={currentDay}
        isCompleted={!!progress[currentDay.day]}
        onToggle={() => onToggleDay(currentDay.day)}
      />
    </div>
  )
}

// ─── Single Day Card ──

function DayCard({ day, isCompleted, onToggle }: {
  day: StudyPlanDay
  isCompleted: boolean
  onToggle: () => void
}) {
  return (
    <div
      className={`rounded-xl border transition-all duration-300 ${
        isCompleted
          ? 'bg-card border-accent/30'
          : 'bg-card border-border hover:border-primary/20'
      }`}
    >
      {/* Card header */}
      <div className="flex items-start gap-4 p-5 pb-4 border-b border-border">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
            isCompleted
              ? 'bg-accent text-white shadow-sm shadow-accent/30'
              : 'bg-muted text-foreground/30 hover:text-foreground hover:bg-muted/70'
          }`}
          title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
        >
          {isCompleted ? <FiCheckCircle size={15} /> : <FiCircle size={15} />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-heading font-semibold text-foreground">
              Day {day.day} — {formatDate(day.date)}
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
              {formatDuration(day.estimatedMinutes)}
            </span>
          </div>

          {/* Topics as pills */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {day.topics.map((topic, i) => (
              <span
                key={i}
                className="px-2.5 py-0.5 rounded-full bg-muted border border-border text-xs text-foreground/70"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="p-5 space-y-4">
        {/* Tasks */}
        <div>
          <h4 className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <FiCheck size={12} /> Tasks
          </h4>
          <ul className="space-y-1.5">
            {day.tasks.map((task, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-1.5 flex-shrink-0" />
                {task}
              </li>
            ))}
          </ul>
        </div>

        {/* Revision reminder */}
        {day.revisionReminder && (
          <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 p-3">
            <h4 className="text-xs font-semibold text-amber-400/80 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <FiRefreshCw size={12} /> Revision
            </h4>
            <p className="text-sm text-foreground/70">{day.revisionReminder}</p>
          </div>
        )}

        {/* Practice questions */}
        {day.practiceQuestions.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FiMessageCircle size={12} /> Practice Questions
            </h4>
            <ul className="space-y-1.5">
              {day.practiceQuestions.map((q, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent/40 mt-1.5 flex-shrink-0" />
                  {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Motivation tip */}
        {day.motivationTip && (
          <div className="flex items-start gap-2 pt-2 border-t border-border/50">
            <FiStar size={14} className="text-amber-400/60 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-foreground/60 italic">
              “{day.motivationTip}”
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  TIMELINE VIEW
// ═══════════════════════════════════════════════════════════

function TimelineView({
  days, progress, onToggleDay,
}: {
  days: StudyPlanDay[]
  progress: Record<number, boolean>
  onToggleDay: (day: number) => void
}) {
  return (
    <div className="space-y-2">
      {days.map((day, idx) => {
        const isDone = !!progress[day.day]
        const isLast = idx === days.length - 1

        return (
          <div key={day.day} className="flex gap-4 group">
            {/* Timeline column */}
            <div className="flex flex-col items-center flex-shrink-0 w-6">
              <div
                className={`w-3 h-3 rounded-full border-2 transition-all duration-200 ${
                  isDone
                    ? 'bg-accent border-accent'
                    : 'bg-card border-primary/40 group-hover:border-primary'
                }`}
              />
              {!isLast && (
                <div className="w-0.5 flex-1 bg-border/50 group-hover:bg-border transition-colors duration-200" />
              )}
            </div>

            {/* Content */}
            <div className={`flex-1 pb-6 ${isLast ? '' : ''}`}>
              <div
                className={`rounded-xl border p-4 transition-all duration-200 ${
                  isDone
                    ? 'bg-card border-accent/20'
                    : 'bg-card border-border hover:border-primary/15'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleDay(day.day)}
                    className={`flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isDone
                        ? 'bg-accent text-white'
                        : 'bg-muted text-foreground/30 hover:text-foreground'
                    }`}
                  >
                    {isDone ? <FiCheck size={13} /> : <span className="text-xs font-medium">{day.day}</span>}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-medium text-foreground">
                        {formatDate(day.date)}
                      </span>
                      <span className="text-xs text-foreground/40">
                        {formatDuration(day.estimatedMinutes)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {day.topics.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full bg-muted text-xs text-foreground/60">
                          {t}
                        </span>
                      ))}
                    </div>
                    <ul className="space-y-1">
                      {day.tasks.slice(0, 2).map((task, i) => (
                        <li key={i} className="text-xs text-foreground/60 flex items-start gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-primary/30 mt-1.5 flex-shrink-0" />
                          {task}
                        </li>
                      ))}
                      {day.tasks.length > 2 && (
                        <li className="text-xs text-foreground/30">
                          +{day.tasks.length - 2} more tasks
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  CALENDAR VIEW
// ═══════════════════════════════════════════════════════════

function CalendarView({
  days, progress, onToggleDay,
}: {
  days: StudyPlanDay[]
  progress: Record<number, boolean>
  onToggleDay: (day: number) => void
}) {
  if (days.length === 0) return null

  // Build a map of date -> day
  const dateMap = new Map<string, StudyPlanDay>()
  for (const day of days) {
    dateMap.set(day.date, day)
  }

  // Determine calendar range
  const firstDate = new Date(days[0].date + 'T00:00:00')
  const lastDate = new Date(days[days.length - 1].date + 'T00:00:00')

  // Start from the first day of the month containing the first date
  const startMonth = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1)
  // End at the last day of the month containing the last date
  const endMonth = new Date(lastDate.getFullYear(), lastDate.getMonth() + 1, 0)

  // Generate month grids
  const months: { year: number; month: number; weeks: (number | null)[][] }[] = []

  let cursor = new Date(startMonth)
  while (cursor <= endMonth) {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()

    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const startDayOfWeek = firstDayOfMonth.getDay() // 0=Sun

    const weeks: (number | null)[][] = []
    let week: (number | null)[] = []

    // Leading empty cells
    for (let i = 0; i < startDayOfWeek; i++) {
      week.push(null)
    }

    for (let d = 1; d <= lastDayOfMonth.getDate(); d++) {
      week.push(d)
      if (week.length === 7) {
        weeks.push(week)
        week = []
      }
    }

    // Trailing empty cells
    if (week.length > 0) {
      while (week.length < 7) week.push(null)
      weeks.push(week)
    }

    months.push({ year, month, weeks })
    cursor = new Date(year, month + 1, 1)
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]

  return (
    <div className="space-y-6">
      {months.map(({ year, month, weeks }) => (
        <div key={`${year}-${month}`} className="rounded-xl bg-card border border-border p-4 sm:p-5">
          <h3 className="text-sm font-heading font-semibold text-foreground mb-3">
            {monthNames[month]} {year}
          </h3>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs text-foreground/30 font-medium py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Weeks */}
          <div className="space-y-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-1">
                {week.map((dayNum, di) => {
                  if (dayNum === null) {
                    return <div key={di} className="aspect-square" />
                  }

                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
                  const studyDay = dateMap.get(dateStr)
                  const isDone = studyDay ? !!progress[studyDay.day] : false

                  return (
                    <div
                      key={di}
                      className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs transition-all duration-200 ${
                        studyDay
                          ? isDone
                            ? 'bg-accent/15 border border-accent/30'
                            : 'bg-primary/10 border border-primary/20 hover:bg-primary/15 cursor-pointer'
                          : ''
                      }`}
                      onClick={() => studyDay && onToggleDay(studyDay.day)}
                      title={studyDay ? `Day ${studyDay.day}: ${studyDay.topics.join(', ')}` : ''}
                    >
                      <span className={`text-xs font-medium ${
                        studyDay ? (isDone ? 'text-accent' : 'text-primary') : 'text-foreground/40'
                      }`}>
                        {dayNum}
                      </span>
                      {studyDay && (
                        <div className={`w-1 h-1 rounded-full mt-0.5 ${
                          isDone ? 'bg-accent' : 'bg-primary/50'
                        }`} />
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-foreground/50">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-primary/10 border border-primary/20" />
          <span>Study Day</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-accent/15 border border-accent/30" />
          <span>Completed</span>
        </div>
      </div>
    </div>
  )
}
