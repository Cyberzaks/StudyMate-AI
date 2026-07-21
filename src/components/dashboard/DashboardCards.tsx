/**
 * StudyMate AI — Dashboard Stat Cards
 *
 * Displays key stats fetched live from Supabase:
 * Total Notes, Total Summaries, Total Quizzes, Total AI Chats, Weekly Progress.
 * All stats are live.
 */

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { getQuizStats } from '../../services/quizService'
import {
  FiFileText,
  FiCpu,
  FiZap,
  FiTrendingUp,
  FiMessageSquare,
} from 'react-icons/fi'

export default function DashboardCards() {
  const { user } = useAuth()
  const [noteCount, setNoteCount] = useState<number | null>(null)
  const [summaryCount, setSummaryCount] = useState<number | null>(null)
  const [lastSummaryTitle, setLastSummaryTitle] = useState<string | null>(null)
  const [chatCount, setChatCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [quizStats, setQuizStats] = useState({
    totalQuizzes: 0,
    averageScore: 0,
    highestScore: 0,
    weeklyCount: 0,
  })

  useEffect(() => {
    if (!user) return

    const fetchStats = async () => {
      try {
        const { count: nCount } = await supabase
          .from('notes')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_archived', false)

        if (nCount !== null) setNoteCount(nCount)

        const { count: sCount, data: sData } = await supabase
          .from('summaries')
          .select('id, note_title', { count: 'exact' })
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)

        if (sCount !== null) setSummaryCount(sCount)
        if (sData && sData.length > 0) {
          setLastSummaryTitle(sData[0].note_title)
        }

        const { count: cCount } = await supabase
          .from('chat_sessions')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)

        if (cCount !== null) setChatCount(cCount)

        const qStats = await getQuizStats(user.id)
        setQuizStats(qStats)
      } catch (err) {
        console.error('Failed to load stats:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [user])

  const weeklyProgressText = quizStats.weeklyCount > 0
    ? `${quizStats.weeklyCount} quiz${quizStats.weeklyCount !== 1 ? 'zes' : ''} this week`
    : 'No quizzes this week'

  const weeklyProgressColor = quizStats.weeklyCount > 0
    ? 'text-emerald-400'
    : 'text-foreground/40'

  const STATS = [
    {
      label: 'Total Notes',
      value: loading ? '…' : String(noteCount ?? 0),
      icon: FiFileText,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
      change:
        noteCount && noteCount > 0
          ? `${noteCount} note${noteCount !== 1 ? 's' : ''} saved`
          : 'No notes yet',
      changeColor:
        noteCount && noteCount > 0 ? 'text-emerald-400' : 'text-foreground/40',
    },
    {
      label: 'Summaries',
      value: loading ? '…' : String(summaryCount ?? 0),
      icon: FiCpu,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      change: lastSummaryTitle
        ? `Last: ${lastSummaryTitle.length > 20 ? lastSummaryTitle.slice(0, 20) + '…' : lastSummaryTitle}`
        : 'No summaries yet',
      changeColor: lastSummaryTitle ? 'text-emerald-400' : 'text-foreground/40',
    },
    {
      label: 'Total Quizzes',
      value: loading ? '…' : String(quizStats.totalQuizzes),
      icon: FiZap,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      change:
        quizStats.totalQuizzes > 0
          ? `Avg ${quizStats.averageScore}% · Best ${quizStats.highestScore}%`
          : 'No quizzes yet',
      changeColor:
        quizStats.totalQuizzes > 0 ? 'text-emerald-400' : 'text-foreground/40',
    },
    {
      label: 'AI Chats',
      value: loading ? '…' : String(chatCount ?? 0),
      icon: FiMessageSquare,
      color: 'text-sky-400',
      bg: 'bg-sky-500/10',
      change:
        chatCount && chatCount > 0
          ? `${chatCount} conversation${chatCount !== 1 ? 's' : ''}`
          : 'No chats yet',
      changeColor:
        chatCount && chatCount > 0 ? 'text-emerald-400' : 'text-foreground/40',
    },
    {
      label: 'Weekly Progress',
      value: loading ? '…' : `${quizStats.averageScore || 0}%`,
      icon: FiTrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      change: weeklyProgressText,
      changeColor: weeklyProgressColor,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
      {STATS.map((stat, i) => {
        const Icon = stat.icon
        return (
          <div
            key={i}
            className="group rounded-2xl border border-border bg-card/85 p-5 shadow-sm shadow-black/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-foreground/45">
                  {stat.label}
                </p>
                <p className={`mt-4 text-4xl font-bold tracking-tight sm:text-5xl ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.bg} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon size={20} className={stat.color} />
              </div>
            </div>
            <p className={`text-sm ${stat.changeColor}`}>{stat.change}</p>
          </div>
        )
      })}
    </div>
  )
}