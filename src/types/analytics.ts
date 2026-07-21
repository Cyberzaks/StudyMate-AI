/**
 * StudyMate AI — Analytics Types
 *
 * Type definitions for analytics dashboard data structures.
 */

export type TimeRange = 'today' | '7d' | '30d' | 'all'

export interface OverviewStats {
  totalNotes: number
  totalSummaries: number
  totalQuizzes: number
  totalQuizzesCompleted: number
  totalStudyPlans: number
  totalChatSessions: number
  totalStudyHours: number
  averageQuizScore: number
  weeklyProductivityScore: number
}

export interface StudyHoursDay {
  date: string
  hours: number
}

export interface WeeklyNotes {
  week: string
  count: number
}

export interface AiUsage {
  name: string
  value: number
  color: string
}

export interface QuizScoreTrend {
  date: string
  score: number
  total: number
  percentage: number
}

export interface DailyActivity {
  date: string
  notes: number
  quizzes: number
  chats: number
  summaries: number
}

export interface MonthlyProgress {
  month: string
  notes: number
  quizzes: number
  studyHours: number
}

export interface GamificationData {
  level: number
  currentXp: number
  xpToNextLevel: number
  currentStreak: number
  longestStreak: number
  badges: Badge[]
  achievements: Achievement[]
}

export interface Badge {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: string
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt: string
}

export interface Insight {
  icon: string
  label: string
  value: string
  detail: string
}

export interface ActivityItem {
  id: string
  type: 'note' | 'summary' | 'quiz' | 'study_plan' | 'chat'
  title: string
  description: string
  timestamp: string
  metadata?: Record<string, unknown>
}

export interface AnalyticsData {
  overview: OverviewStats
  studyHours: StudyHoursDay[]
  weeklyNotes: WeeklyNotes[]
  aiUsage: AiUsage[]
  quizScores: QuizScoreTrend[]
  dailyActivity: DailyActivity[]
  monthlyProgress: MonthlyProgress[]
  gamification: GamificationData
  insights: Insight[]
  recentActivity: ActivityItem[]
}