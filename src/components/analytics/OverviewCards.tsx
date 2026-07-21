/**
 * StudyMate AI — Analytics Overview Cards
 *
 * Displays key metrics in professional stat cards with icons and hover effects.
 */

import { FiFileText, FiCpu, FiZap, FiCalendar, FiMessageSquare, FiClock, FiAward, FiTrendingUp } from 'react-icons/fi'
import type { OverviewStats } from '../../types/analytics'

interface Props {
  stats: OverviewStats
}

const CARDS = [
  {
    key: 'notes',
    label: 'Total Notes',
    icon: FiFileText,
    color: 'from-purple-500 to-indigo-500',
    getValue: (s: OverviewStats) => s.totalNotes,
  },
  {
    key: 'summaries',
    label: 'AI Summaries',
    icon: FiCpu,
    color: 'from-blue-500 to-cyan-500',
    getValue: (s: OverviewStats) => s.totalSummaries,
  },
  {
    key: 'quizzes',
    label: 'Quizzes Generated',
    icon: FiZap,
    color: 'from-amber-500 to-orange-500',
    getValue: (s: OverviewStats) => s.totalQuizzes,
  },
  {
    key: 'plans',
    label: 'Study Plans',
    icon: FiCalendar,
    color: 'from-green-500 to-emerald-500',
    getValue: (s: OverviewStats) => s.totalStudyPlans,
  },
  {
    key: 'chats',
    label: 'Chat Conversations',
    icon: FiMessageSquare,
    color: 'from-cyan-500 to-teal-500',
    getValue: (s: OverviewStats) => s.totalChatSessions,
  },
  {
    key: 'hours',
    label: 'Study Hours',
    icon: FiClock,
    color: 'from-violet-500 to-purple-500',
    getValue: (s: OverviewStats) => s.totalStudyHours,
  },
  {
    key: 'score',
    label: 'Avg Quiz Score',
    icon: FiAward,
    color: 'from-pink-500 to-rose-500',
    getValue: (s: OverviewStats) => `${s.averageQuizScore}%`,
  },
  {
    key: 'productivity',
    label: 'Productivity Score',
    icon: FiTrendingUp,
    color: 'from-lime-500 to-green-500',
    getValue: (s: OverviewStats) => `${s.weeklyProductivityScore}%`,
  },
]

export default function OverviewCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map((card) => {
        const Icon = card.icon
        const value = card.getValue(stats)
        return (
          <div
            key={card.key}
            className="relative group rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
          >
            {/* Gradient bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-xl bg-gradient-to-r ${card.color}`} />

            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground/50">{card.label}</p>
                <p className="text-2xl font-bold font-heading text-foreground tabular-nums">{value}</p>
              </div>
              <div className={`p-2.5 rounded-lg bg-gradient-to-br ${card.color} bg-opacity-10 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="text-white" size={18} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}