/**
 * StudyMate AI — Analytics Service
 *
 * Queries real Supabase data and computes all analytics stats,
 * charts, gamification, insights, and activity timeline.
 */

import { supabase } from '../supabase/client'
import type { AnalyticsData, TimeRange, OverviewStats, GamificationData, Insight, ActivityItem } from '../types/analytics'

// ─── Helpers ──────────────────────────────────────────────────

function getDateRange(timeRange: TimeRange): { start: Date; end: Date } {
  const end = new Date()
  let start: Date
  switch (timeRange) {
    case 'today':
      start = new Date()
      start.setHours(0, 0, 0, 0)
      break
    case '7d':
      start = new Date(end)
      start.setDate(start.getDate() - 6)
      start.setHours(0, 0, 0, 0)
      break
    case '30d':
      start = new Date(end)
      start.setDate(start.getDate() - 29)
      start.setHours(0, 0, 0, 0)
      break
    case 'all':
    default:
      start = new Date(0)
      break
  }
  return { start, end }
}

function formatISODate(d: Date): string {
  return d.toISOString()
}

function formatDateStr(date: Date): string {
  return date.toISOString().split('T')[0]
}

function getWeekId(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  return formatDateStr(monday)
}

function getMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

// ─── Main Analytics Fetcher ──────────────────────────────────

export async function fetchAnalyticsData(userId: string, timeRange: TimeRange = '30d'): Promise<AnalyticsData> {
  const { start, end } = getDateRange(timeRange)
  const startISO = formatISODate(start)
  const endISO = formatISODate(end)

  const [notes, summaries, quizSessions, studyPlans, studySessions, chatSessions, achievements, studyStreaks] =
    await Promise.all([
      fetchNotes(userId, startISO, endISO),
      fetchSummaries(userId, startISO, endISO),
      fetchQuizSessions(userId, startISO, endISO),
      fetchStudyPlans(userId),
      fetchStudySessions(userId, startISO, endISO),
      fetchChatSessions(userId, startISO, endISO),
      fetchAchievements(userId),
      fetchStudyStreaks(userId),
    ])

  // ── Overview Stats ──
  const completedQuizzes = quizSessions.filter((q) => q.is_completed)
  const avgScore =
    completedQuizzes.length > 0
      ? Math.round(
          completedQuizzes.reduce((sum, q) => {
            const pct = q.total_questions > 0 ? (q.score / q.total_questions) * 100 : 0
            return sum + pct
          }, 0) / completedQuizzes.length,
        )
      : 0

  const totalStudyMinutes = studySessions.filter((s) => s.is_completed).reduce((sum, s) => sum + (s.duration_minutes || 0), 0)
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10

  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekAgoISO = formatISODate(weekAgo)
  const recentNotes = notes.filter((n) => n.created_at >= weekAgoISO).length
  const recentSummaries = summaries.filter((s) => s.created_at >= weekAgoISO).length
  const recentQuizzes = quizSessions.filter((q) => q.created_at >= weekAgoISO).length
  const recentStudySessions = studySessions.filter((s) => s.created_at >= weekAgoISO).length
  const recentChats = chatSessions.filter((c) => c.created_at >= weekAgoISO).length
  const weeklyActivityCount = recentNotes + recentSummaries + recentQuizzes + recentStudySessions + recentChats
  const weeklyProductivityScore = Math.min(Math.round((weeklyActivityCount / 14) * 100), 100)

  const overview: OverviewStats = {
    totalNotes: notes.length,
    totalSummaries: summaries.length,
    totalQuizzes: quizSessions.length,
    totalQuizzesCompleted: completedQuizzes.length,
    totalStudyPlans: studyPlans.length,
    totalChatSessions: chatSessions.length,
    totalStudyHours,
    averageQuizScore: avgScore,
    weeklyProductivityScore,
  }

  // ── Charts Data ──
  const studyHours = computeStudyHours(studySessions)
  const weeklyNotes = computeWeeklyNotes(notes, start, end)
  const aiUsage = [
    { name: 'Summaries', value: summaries.length, color: '#7C3AED' },
    { name: 'Quizzes', value: quizSessions.length, color: '#3B82F6' },
    { name: 'Chat', value: chatSessions.length, color: '#06B6D4' },
    { name: 'Study Plans', value: studyPlans.length, color: '#22C55E' },
  ]
  const quizScores = computeQuizScoreTrend(completedQuizzes)
  const dailyActivity = computeDailyActivity(notes, summaries, quizSessions, chatSessions)
  const monthlyProgress = computeMonthlyProgress(notes, quizSessions, studySessions)

  // ── Gamification ──
  const gamification = computeGamificationData(
    studyStreaks, achievements, notes, summaries, quizSessions, chatSessions, studySessions,
  )

  // ── Insights ──
  const insights = computeInsights(notes, studySessions, quizSessions, studyStreaks, avgScore, totalStudyHours, summaries, chatSessions)

  // ── Recent Activity ──
  const recentActivity = computeRecentActivity(notes, summaries, completedQuizzes, studyPlans, chatSessions, timeRange)

  return { overview, studyHours, weeklyNotes, aiUsage, quizScores, dailyActivity, monthlyProgress, gamification, insights, recentActivity }
}

// ─── Data Fetchers ────────────────────────────────────────────

async function fetchNotes(userId: string, startISO: string, endISO: string) {
  const { data, error } = await supabase
    .from('notes')
    .select('id, title, subject, tags, created_at, updated_at')
    .eq('user_id', userId)
    .gte('created_at', startISO)
    .lte('created_at', endISO)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchSummaries(userId: string, startISO: string, endISO: string) {
  const { data, error } = await supabase
    .from('summaries')
    .select('id, note_title, content, created_at')
    .eq('user_id', userId)
    .gte('created_at', startISO)
    .lte('created_at', endISO)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchQuizSessions(userId: string, startISO: string, endISO: string) {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('id, title, topic, score, total_questions, is_completed, created_at, time_taken_seconds')
    .eq('user_id', userId)
    .gte('created_at', startISO)
    .lte('created_at', endISO)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchStudyPlans(userId: string) {
  const { data, error } = await supabase
    .from('study_plans')
    .select('id, title, subject, start_date, end_date, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchStudySessions(userId: string, startISO: string, endISO: string) {
  const { data: allSessions, error } = await supabase
    .from('study_sessions')
    .select('id, title, topic, duration_minutes, scheduled_date, is_completed, created_at, study_plan_id')
    .gte('created_at', startISO)
    .lte('created_at', endISO)
  if (error) throw error

  const { data: userPlans } = await supabase
    .from('study_plans')
    .select('id')
    .eq('user_id', userId)
  const planIds = (userPlans || []).map((p) => p.id)
  if (planIds.length === 0) return []

  return (allSessions || []).filter((s) => planIds.includes(s.study_plan_id))
}

async function fetchChatSessions(userId: string, startISO: string, endISO: string) {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('id, title, note_title, created_at')
    .eq('user_id', userId)
    .gte('created_at', startISO)
    .lte('created_at', endISO)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchAchievements(userId: string) {
  const { data, error } = await supabase
    .from('achievements')
    .select('id, title, description, icon, unlocked_at')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false })
  if (error) throw error
  return data || []
}

async function fetchStudyStreaks(userId: string) {
  const { data, error } = await supabase
    .from('study_streaks')
    .select('id, streak_date, created_at')
    .eq('user_id', userId)
    .order('streak_date', { ascending: false })
  if (error) throw error
  return data || []
}

// ─── Computation Functions ────────────────────────────────────

interface SessionWithDate {
  is_completed: boolean
  duration_minutes: number | null
  scheduled_date: string | null
  created_at: string | null
}

function computeStudyHours(sessions: SessionWithDate[]) {
  const dayMap: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dayMap[formatDateStr(d)] = 0
  }
  for (const s of sessions) {
    if (!s.is_completed || !s.duration_minutes) continue
    const dateStr = s.scheduled_date?.split('T')[0] || formatDateStr(new Date(s.created_at || ''))
    if (dayMap[dateStr] !== undefined) {
      dayMap[dateStr] += s.duration_minutes / 60
    }
  }
  return Object.entries(dayMap).map(([date, hours]) => ({
    date,
    hours: Math.round(hours * 10) / 10,
  }))
}

function computeWeeklyNotes(notes: Array<{ created_at: string }>, rangeStart: Date, _rangeEnd: Date) {
  const weekMap: Record<string, number> = {}
  const cursor = new Date(rangeStart)
  const today = new Date()
  while (cursor <= today) {
    const weekId = getWeekId(cursor)
    weekMap[weekId] = 0
    cursor.setDate(cursor.getDate() + 7)
  }
  for (const n of notes) {
    const weekId = getWeekId(new Date(n.created_at))
    if (weekMap[weekId] !== undefined) weekMap[weekId]++
  }
  return Object.entries(weekMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, count]) => ({ week, count }))
}

function computeQuizScoreTrend(completedQuizzes: Array<{ score: number; total_questions: number; created_at: string }>) {
  return completedQuizzes
    .map((q) => ({
      date: formatDateStr(new Date(q.created_at)),
      score: q.score,
      total: q.total_questions,
      percentage: q.total_questions > 0 ? Math.round((q.score / q.total_questions) * 100) : 0,
    }))
    .reverse()
}

function computeDailyActivity(
  notes: Array<{ created_at: string }>,
  summaries: Array<{ created_at: string }>,
  quizzes: Array<{ created_at: string }>,
  chats: Array<{ created_at: string }>,
) {
  const dayMap: Record<string, { notes: number; quizzes: number; chats: number; summaries: number }> = {}
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dayMap[formatDateStr(d)] = { notes: 0, quizzes: 0, chats: 0, summaries: 0 }
  }
  for (const n of notes) {
    const key = formatDateStr(new Date(n.created_at))
    if (dayMap[key]) dayMap[key].notes++
  }
  for (const s of summaries) {
    const key = formatDateStr(new Date(s.created_at))
    if (dayMap[key]) dayMap[key].summaries++
  }
  for (const q of quizzes) {
    const key = formatDateStr(new Date(q.created_at))
    if (dayMap[key]) dayMap[key].quizzes++
  }
  for (const c of chats) {
    const key = formatDateStr(new Date(c.created_at))
    if (dayMap[key]) dayMap[key].chats++
  }
  return Object.entries(dayMap).map(([date, counts]) => ({ date, ...counts }))
}

function computeMonthlyProgress(
  notes: Array<{ created_at: string }>,
  quizzes: Array<{ created_at: string }>,
  sessions: SessionWithDate[],
) {
  const monthMap: Record<string, { notes: number; quizzes: number; studyHours: number }> = {}
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    monthMap[getMonthLabel(d)] = { notes: 0, quizzes: 0, studyHours: 0 }
  }
  for (const n of notes) {
    const key = getMonthLabel(new Date(n.created_at))
    if (monthMap[key]) monthMap[key].notes++
  }
  for (const q of quizzes) {
    const key = getMonthLabel(new Date(q.created_at))
    if (monthMap[key]) monthMap[key].quizzes++
  }
  for (const s of sessions) {
    if (!s.is_completed) continue
    const key = getMonthLabel(new Date(s.created_at || ''))
    if (monthMap[key]) {
      monthMap[key].studyHours += (s.duration_minutes || 0) / 60
    }
  }
  return Object.entries(monthMap).map(([month, data]) => ({
    month,
    ...data,
    studyHours: Math.round(data.studyHours * 10) / 10,
  }))
}

function computeGamificationData(
  streaks: Array<{ streak_date: string }>,
  achievements: Array<{ id: string; title: string; description: string; icon: string; unlocked_at: string }>,
  notes: unknown[],
  summaries: unknown[],
  quizzes: unknown[],
  chats: unknown[],
  studySessions: SessionWithDate[],
): GamificationData {
  const streakDates = streaks.map((s) => s.streak_date).sort().reverse()

  // Current streak
  let currentStreak = 0
  const today = formatDateStr(new Date())
  const yesterday = formatDateStr(new Date(Date.now() - 86400000))
  if (streakDates[0] === today || streakDates[0] === yesterday) {
    let checkDate = streakDates[0] === today ? today : yesterday
    for (const d of streakDates) {
      if (d === checkDate) {
        currentStreak++
        const prev = new Date(checkDate)
        prev.setDate(prev.getDate() - 1)
        checkDate = formatDateStr(prev)
      } else if (d < checkDate) {
        break
      }
    }
  }

  // Longest streak
  let longestStreak = 0
  if (streakDates.length > 0) {
    let run = 1
    const sorted = [...streakDates].map((s) => new Date(s)).sort((a, b) => a.getTime() - b.getTime())
    for (let i = 1; i < sorted.length; i++) {
      const diff = (sorted[i].getTime() - sorted[i - 1].getTime()) / 86400000
      if (Math.abs(diff - 1) < 0.1) {
        run++
      } else {
        longestStreak = Math.max(longestStreak, run)
        run = 1
      }
    }
    longestStreak = Math.max(longestStreak, run)
  }

  // XP & Level
  const totalActivities = notes.length + summaries.length + chats.length
  const completedQuizzesCount = quizzes.length
  const completedSessionsCount = studySessions.filter((s) => s.is_completed).length
  const totalXp = totalActivities * 10 + completedQuizzesCount * 20 + completedSessionsCount * 15
  let level = 1
  let requiredXp = 100
  let remainingXp = totalXp
  while (remainingXp >= requiredXp) {
    remainingXp -= requiredXp
    level++
    requiredXp = level * 100
  }

  const totalStudyMinutes = studySessions.filter((s) => s.is_completed).reduce((sum, s) => sum + (s.duration_minutes || 0), 0)

  const badges = [
    { id: 'first-note', title: 'First Note', description: 'Created your first note', icon: '📝', unlocked: notes.length >= 1 },
    { id: 'first-quiz', title: 'Quiz Taker', description: 'Completed your first quiz', icon: '🎯', unlocked: quizzes.length >= 1 },
    { id: 'streak-3', title: '3-Day Streak', description: 'Studied 3 days in a row', icon: '🔥', unlocked: longestStreak >= 3 },
    { id: 'streak-7', title: 'Week Warrior', description: '7-day study streak', icon: '⚡', unlocked: longestStreak >= 7 },
    { id: 'streak-30', title: 'Monthly Master', description: '30-day study streak', icon: '💪', unlocked: longestStreak >= 30 },
    { id: 'ten-quizzes', title: 'Quiz Master', description: 'Completed 10 quizzes', icon: '🧠', unlocked: quizzes.length >= 10 },
    { id: 'ten-notes', title: 'Note Collector', description: 'Created 10 notes', icon: '📚', unlocked: notes.length >= 10 },
    { id: 'level-5', title: 'Level 5 Scholar', description: 'Reached level 5', icon: '🌟', unlocked: level >= 5 },
    { id: 'level-10', title: 'Level 10 Legend', description: 'Reached level 10', icon: '👑', unlocked: level >= 10 },
    { id: 'hour-milestone', title: 'Study Hour Milestone', description: 'Studied 10+ hours', icon: '⏰', unlocked: totalStudyMinutes >= 600 },
  ]

  return {
    level,
    currentXp: remainingXp,
    xpToNextLevel: requiredXp,
    currentStreak,
    longestStreak,
    badges,
    achievements: achievements.map((a) => ({ id: a.id, title: a.title, description: a.description, icon: a.icon, unlockedAt: a.unlocked_at })),
  }
}

function computeInsights(
  notes: Array<{ subject: string | null }>,
  studySessions: SessionWithDate[],
  quizSessions: Array<{ score: number; total_questions: number }>,
  studyStreaks: Array<{ streak_date: string }>,
  avgScore: number,
  totalStudyHours: number,
  summaries: unknown[],
  chatSessions: unknown[],
): Insight[] {
  const insights: Insight[] = []

  const subjectCounts: Record<string, number> = {}
  for (const n of notes) {
    if (n.subject) subjectCounts[n.subject] = (subjectCounts[n.subject] || 0) + 1
  }
  const sortedSubjects = Object.entries(subjectCounts).sort(([, a], [, b]) => b - a)
  insights.push({
    icon: '📖',
    label: 'Most Studied Subject',
    value: sortedSubjects.length > 0 ? sortedSubjects[0][0] : 'No data yet',
    detail: sortedSubjects.length > 0 ? `${sortedSubjects[0][1]} notes` : 'Create notes with subjects',
  })

  const dayCounts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 }
  for (const s of studySessions) {
    if (s.is_completed && s.created_at) {
      dayCounts[new Date(s.created_at).toLocaleDateString('en-US', { weekday: 'short' })]++
    }
  }
  const bestDay = Object.entries(dayCounts).sort(([, a], [, b]) => b - a)[0]
  insights.push({
    icon: '📅',
    label: 'Best Study Day',
    value: bestDay[1] > 0 ? bestDay[0] : 'No data',
    detail: bestDay[1] > 0 ? `${bestDay[1]} sessions on ${bestDay[0]}s` : 'Complete study sessions',
  })

  const completedSessions = studySessions.filter((s) => s.is_completed && s.duration_minutes)
  const avgDuration = completedSessions.length > 0
    ? Math.round(completedSessions.reduce((sum, s) => sum + s.duration_minutes!, 0) / completedSessions.length)
    : 0
  insights.push({
    icon: '⏱️',
    label: 'Average Session',
    value: avgDuration > 0 ? `${avgDuration} min` : 'No sessions',
    detail: avgDuration > 0 ? `Across ${completedSessions.length} sessions` : 'Start a study session',
  })

  insights.push({
    icon: '🎯',
    label: 'Average Quiz Score',
    value: `${avgScore}%`,
    detail: avgScore > 80 ? 'Great!' : avgScore > 60 ? 'Good progress' : 'Keep practicing',
  })

  insights.push({
    icon: '⏰',
    label: 'Total Study Hours',
    value: `${totalStudyHours}h`,
    detail: totalStudyHours > 10 ? 'Impressive!' : 'Keep building momentum',
  })

  insights.push({
    icon: '🤖',
    label: 'AI Usage',
    value: `${summaries.length + quizSessions.length + chatSessions.length} total`,
    detail: `${summaries.length} summaries, ${quizSessions.length} quizzes, ${chatSessions.length} chats`,
  })

  if (notes.length === 0) {
    insights.push({ icon: '💡', label: 'Recommendation', value: 'Create Your First Note', detail: 'Start to unlock features' })
  } else if (quizSessions.length === 0) {
    insights.push({ icon: '💡', label: 'Recommendation', value: 'Try a Quiz', detail: 'Test your knowledge with AI quizzes' })
  } else if (avgScore < 60) {
    insights.push({ icon: '💡', label: 'Recommendation', value: 'Review Weak Areas', detail: 'Focus on lower-scoring subjects' })
  } else {
    insights.push({
      icon: '💡', label: 'Recommendation', value: 'Stay Consistent',
      detail: `You're on a ${studyStreaks.length > 0 ? 'great track' : 'good start'} — keep it up!`,
    })
  }

  return insights
}

function computeRecentActivity(
  notes: Array<{ id: string; title: string; created_at: string }>,
  summaries: Array<{ id: string; note_title: string; created_at: string }>,
  completedQuizzes: Array<{ id: string; title: string; score: number; total_questions: number; created_at: string }>,
  studyPlans: Array<{ id: string; title: string; created_at: string }>,
  chatSessions: Array<{ id: string; title: string; created_at: string }>,
  timeRange: TimeRange,
): ActivityItem[] {
  const items: ActivityItem[] = []

  for (const n of notes) items.push({ id: n.id, type: 'note', title: n.title || 'Untitled', description: 'Note created', timestamp: n.created_at })
  for (const s of summaries) items.push({ id: s.id, type: 'summary', title: s.note_title || 'Untitled', description: 'AI Summary generated', timestamp: s.created_at })
  for (const q of completedQuizzes) {
    const pct = q.total_questions > 0 ? Math.round((q.score / q.total_questions) * 100) : 0
    items.push({ id: q.id, type: 'quiz', title: q.title || 'Untitled', description: `Quiz — ${pct}% (${q.score}/${q.total_questions})`, timestamp: q.created_at })
  }
  for (const p of studyPlans) items.push({ id: p.id, type: 'study_plan', title: p.title || 'Untitled', description: 'Study plan created', timestamp: p.created_at })
  for (const c of chatSessions) items.push({ id: c.id, type: 'chat', title: c.title || 'Untitled', description: 'AI Chat session', timestamp: c.created_at })

  items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  const limit = timeRange === 'today' ? 10 : timeRange === '7d' ? 25 : timeRange === '30d' ? 50 : 100
  return items.slice(0, limit)
}