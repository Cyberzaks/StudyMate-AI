/**
 * StudyMate AI — Activity Timeline
 *
 * Displays a chronological list of recent user activity.
 */

import { useState } from 'react'
import { FiFileText, FiCpu, FiZap, FiCalendar, FiMessageSquare, FiClock } from 'react-icons/fi'
import type { ActivityItem, TimeRange } from '../../types/analytics'

interface Props {
  activities: ActivityItem[]
  timeRange: TimeRange
  onTimeRangeChange: (range: TimeRange) => void
  loading?: boolean
}

const RANGE_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: 'All Time', value: 'all' },
]

const TYPE_CONFIG: Record<string, { icon: React.ComponentType<{ size?: number; className?: string }>; color: string }> = {
  note: { icon: FiFileText, color: 'text-purple-400' },
  summary: { icon: FiCpu, color: 'text-blue-400' },
  quiz: { icon: FiZap, color: 'text-amber-400' },
  study_plan: { icon: FiCalendar, color: 'text-green-400' },
  chat: { icon: FiMessageSquare, color: 'text-cyan-400' },
}

function formatTimestamp(ts: string): string {
  const d = new Date(ts)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function ActivityTimeline({ activities, timeRange, onTimeRangeChange, loading }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold font-heading text-foreground">📋 Recent Activity</h2>
          <p className="text-xs text-foreground/40 mt-0.5">Your latest learning actions</p>
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onTimeRangeChange(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 cursor-pointer ${
                timeRange === opt.value
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-foreground/50 hover:text-foreground hover:bg-card'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-foreground/40">Loading activity...</p>
            </div>
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <FiClock className="text-foreground/20 mb-3" size={36} />
            <p className="text-sm text-foreground/40">No activity found</p>
            <p className="text-xs text-foreground/30 mt-1">Start learning to see your activity here</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[17px] top-3 bottom-3 w-px bg-border/60" />

            <div className="space-y-0">
              {activities.map((item, i) => {
                const config = TYPE_CONFIG[item.type]
                const Icon = config?.icon || FiFileText
                return (
                  <div key={`${item.id}-${i}`} className="relative flex items-start gap-4 py-3 group">
                    {/* Dot with icon */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className={`w-9 h-9 rounded-full bg-muted flex items-center justify-center border border-border group-hover:border-primary/30 transition-all duration-200 ${config?.color || 'text-foreground/60'}`}>
                        <Icon size={14} />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 py-1">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors duration-200">
                        {item.title}
                      </p>
                      <p className="text-xs text-foreground/50 mt-0.5">{item.description}</p>
                    </div>

                    {/* Time */}
                    <span className="text-[10px] text-foreground/30 flex-shrink-0 whitespace-nowrap pt-1.5">
                      {formatTimestamp(item.timestamp)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}