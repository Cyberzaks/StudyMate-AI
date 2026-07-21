/**
 * StudyMate AI — Analytics Page
 *
 * Main analytics dashboard page that fetches real Supabase data
 * and displays overview cards, charts, gamification, insights,
 * activity timeline, and export options.
 */

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { fetchAnalyticsData } from '../../services/analyticsService'
import type { AnalyticsData, TimeRange } from '../../types/analytics'
import OverviewCards from './OverviewCards'
import ChartsSection from './ChartsSection'
import GamificationSection from './GamificationSection'
import InsightsSection from './InsightsSection'
import ActivityTimeline from './ActivityTimeline'
import ExportAnalytics from './ExportAnalytics'

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')

  const loadData = useCallback(async () => {
    if (!user) return
    try {
      setLoading(true)
      setError(null)
      const result = await fetchAnalyticsData(user.id, timeRange)
      setData(result)
    } catch (err) {
      console.error('Failed to load analytics:', err)
      setError('Failed to load analytics data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user, timeRange])

  useEffect(() => {
    loadData()
  }, [loadData])

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">📊 Analytics Dashboard</h1>
            <p className="text-sm text-foreground/50 mt-1">Loading your learning insights...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-card border border-border p-5 animate-pulse">
              <div className="h-3 w-20 bg-muted rounded mb-3" />
              <div className="h-8 w-16 bg-muted rounded" />
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-card border border-border p-5 animate-pulse">
          <div className="h-[220px] bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <span className="text-2xl">⚠️</span>
        </div>
        <p className="text-lg font-medium text-foreground mb-2">Something went wrong</p>
        <p className="text-sm text-foreground/50 mb-6">{error}</p>
        <button
          onClick={loadData}
          className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors duration-200 cursor-pointer"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">📊 Analytics Dashboard</h1>
          <p className="text-sm text-foreground/50 mt-1">
            Track your learning journey with real-time insights
          </p>
        </div>
        <ExportAnalytics data={data} timeRange={timeRange} />
      </div>

      {/* Time Range Filter */}
      <div className="flex items-center gap-2 bg-muted rounded-lg p-1 w-fit">
        {([
          { label: 'Today', value: 'today' },
          { label: 'Last 7 Days', value: '7d' },
          { label: 'Last 30 Days', value: '30d' },
          { label: 'All Time', value: 'all' },
        ] as const).map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTimeRange(opt.value)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 cursor-pointer ${
              timeRange === opt.value
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground/50 hover:text-foreground hover:bg-card'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Overview Cards */}
      <OverviewCards stats={data.overview} />

      {/* Charts */}
      <ChartsSection
        studyHours={data.studyHours}
        weeklyNotes={data.weeklyNotes}
        aiUsage={data.aiUsage}
        quizScores={data.quizScores}
        dailyActivity={data.dailyActivity}
        monthlyProgress={data.monthlyProgress}
      />

      {/* Gamification */}
      <GamificationSection data={data.gamification} />

      {/* Insights */}
      <InsightsSection insights={data.insights} />

      {/* Activity Timeline */}
      <ActivityTimeline
        activities={data.recentActivity}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        loading={loading}
      />
    </div>
  )
}