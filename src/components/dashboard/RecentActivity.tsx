/**
 * StudyMate AI — Recent Activity Section
 *
 * Shows recently created notes, AI summaries, completed quizzes,
 * and AI chat conversations from the database, merged into a
 * single chronological feed.
 */

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { getRecentQuizzes } from '../../services/quizService'
import {
  FiFileText,
  FiCpu,
  FiClock,
  FiZap,
  FiMessageSquare,
  FiInbox,
} from 'react-icons/fi'

interface ActivityItem {
  id: string
  type: 'note' | 'quiz' | 'summary' | 'chat'
  icon: typeof FiFileText
  title: string
  description: string
  time: string
  color: string
  bg: string
}

export default function RecentActivity() {
  const { user } = useAuth()
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const loadActivity = async () => {
      try {
        const { data: notes } = await supabase
          .from('notes')
          .select('id, title, created_at')
          .eq('user_id', user.id)
          .eq('is_archived', false)
          .order('created_at', { ascending: false })
          .limit(4)

        const { data: summaries } = await supabase
          .from('summaries')
          .select('id, note_title, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(4)

        const { data: chats } = await supabase
          .from('chat_sessions')
          .select('id, title, updated_at')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })
          .limit(4)

        const recentQuizzes = await getRecentQuizzes(user.id, 4)

        const items: ActivityItem[] = []

        ;(notes || []).forEach((note) => {
          items.push({
            id: `note-${note.id}`,
            type: 'note' as const,
            icon: FiFileText,
            title: note.title,
            description: 'Created a new note',
            time: formatRelativeTime(note.created_at),
            color: 'text-violet-400',
            bg: 'bg-violet-500/10',
          })
        })

        ;(summaries || []).forEach((s) => {
          items.push({
            id: `summary-${s.id}`,
            type: 'summary' as const,
            icon: FiCpu,
            title: s.note_title,
            description: 'Generated AI summary',
            time: formatRelativeTime(s.created_at),
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
          })
        })

        ;(chats || []).forEach((c) => {
          items.push({
            id: `chat-${c.id}`,
            type: 'chat' as const,
            icon: FiMessageSquare,
            title: c.title || 'AI Chat',
            description: 'Had an AI study conversation',
            time: formatRelativeTime(c.updated_at || c.created_at),
            color: 'text-sky-400',
            bg: 'bg-sky-500/10',
          })
        })

        ;(recentQuizzes || []).forEach((q) => {
          const pct =
            q.score && q.total_questions
              ? Math.round((q.score / q.total_questions) * 100)
              : 0
          items.push({
            id: `quiz-${q.id}`,
            type: 'quiz' as const,
            icon: FiZap,
            title: q.title,
            description: `Completed quiz · ${q.score ?? 0}/${q.total_questions ?? 0} (${pct}%)`,
            time: formatRelativeTime(q.created_at),
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
          })
        })

        items.sort((a, b) => {
          const aTime = parseRelativeTime(a.time)
          const bTime = parseRelativeTime(b.time)
          return bTime - aTime
        })

        setActivities(items.slice(0, 10))
      } catch (err) {
        console.error('Failed to load recent activity:', err)
      } finally {
        setLoading(false)
      }
    }

    loadActivity()
  }, [user])

  if (loading) {
    return (
      <section className="rounded-[28px] border border-border bg-card/70 p-6 shadow-sm shadow-black/5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-foreground">Recent Activity</h2>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/40">
            <FiClock size={12} />
            Live feed
          </span>
        </div>
        <div className="flex min-h-[280px] items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-[28px] border border-border bg-card/70 p-6 shadow-sm shadow-black/5 sm:p-7">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Recent Activity</h2>
          <p className="mt-1 text-sm text-foreground/50">Your latest notes, summaries, quizzes, and chats.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/40">
          <FiClock size={12} />
          Live feed
        </span>
      </div>

      {activities.length > 0 ? (
        <div className="relative space-y-3 before:absolute before:left-[21px] before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-border">
          {activities.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.id}
                className="relative flex items-start gap-4 rounded-2xl border border-border/70 bg-background/40 p-4 transition-all duration-300 hover:border-primary/25 hover:bg-background/70"
              >
                <div className="relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background shadow-sm">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.bg}`}>
                    <Icon size={16} className={item.color} />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm text-foreground/55">{item.description}</p>
                </div>
                <span className="shrink-0 pt-1 text-xs font-medium text-foreground/45">{item.time}</span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[24px] border border-dashed border-border bg-background/40 px-6 py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FiInbox size={28} />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No activity yet</h3>
          <p className="mt-2 max-w-md text-sm text-foreground/55">
            Start by creating your first note, generating a summary, or taking a quiz to see your most recent learning activity here.
          </p>
        </div>
      )}
    </section>
  )
}

/** Format an ISO date string as a relative label */
function formatRelativeTime(iso: string | null): string {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHrs < 24) return `${diffHrs}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/** Simple heuristic to sort relative time labels */
function parseRelativeTime(label: string): number {
  if (label === 'Just now') return Date.now()
  const match = label.match(/(\d+)\s*(m|h|d)/)
  if (!match) return 0
  const num = parseInt(match[1], 10)
  const unit = match[2]
  if (unit === 'm') return Date.now() - num * 60 * 1000
  if (unit === 'h') return Date.now() - num * 3600 * 1000
  if (unit === 'd') return Date.now() - num * 86400 * 1000
  return 0
}