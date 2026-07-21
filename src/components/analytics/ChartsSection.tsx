/**
 * StudyMate AI — Analytics Charts Section
 *
 * Interactive Recharts components for all analytics visualizations.
 */

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts'
import { useTheme } from '../../contexts/ThemeContext'
import type { StudyHoursDay, WeeklyNotes, AiUsage, QuizScoreTrend, DailyActivity, MonthlyProgress } from '../../types/analytics'

interface Props {
  studyHours: StudyHoursDay[]
  weeklyNotes: WeeklyNotes[]
  aiUsage: AiUsage[]
  quizScores: QuizScoreTrend[]
  dailyActivity: DailyActivity[]
  monthlyProgress: MonthlyProgress[]
}

// ─── Chart Tooltip Styles ────────────────────────────────────

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── Chart Components ────────────────────────────────────────

function StudyHoursChart({ data }: { data: StudyHoursDay[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: theme === 'light' ? '1px solid rgba(124, 58, 237, 0.2)' : '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">Study Hours (Last 7 Days)</h3>
      <p className="text-xs text-foreground/40 mb-4">Daily time spent studying</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.08)" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#718096', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'rgba(124,58,237,0.1)' }}
            tickFormatter={formatDateLabel}
          />
          <YAxis tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} unit="h" />
          <Tooltip {...tooltipStyle} formatter={(value: number) => [`${value}h`, 'Study Hours']} labelFormatter={formatDateLabel} />
          <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === data.length - 1 ? '#7C3AED' : '#7C3AED80'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function WeeklyNotesChart({ data }: { data: WeeklyNotes[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  if (data.length === 0) return null
  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">Notes Created Per Week</h3>
      <p className="text-xs text-foreground/40 mb-4">Weekly note-creation activity</p>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.08)" />
          <XAxis
            dataKey="week"
            tick={{ fill: '#718096', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: 'rgba(124,58,237,0.1)' }}
            tickFormatter={(v) => formatDateLabel(v)}
          />
          <YAxis tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} labelFormatter={(v) => formatDateLabel(v)} />
          <defs>
            <linearGradient id="notesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="count" stroke="#7C3AED" fill="url(#notesGradient)" strokeWidth={2} dot={{ fill: '#7C3AED', r: 3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function AiUsageChart({ data }: { data: AiUsage[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null
  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">AI Usage Breakdown</h3>
      <p className="text-xs text-foreground/40 mb-4">Summaries vs Quizzes vs Chat vs Plans</p>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} formatter={(value: number, name: string) => [value, name]} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value: string) => (
              <span style={{ color: '#a0aec0', fontSize: '12px' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

function QuizScoresChart({ data }: { data: QuizScoreTrend[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  if (data.length === 0) return null
  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">Quiz Score Trend</h3>
      <p className="text-xs text-foreground/40 mb-4">Performance over time</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.08)" />
          <XAxis dataKey="date" tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'rgba(124,58,237,0.1)' }} tickFormatter={formatDateLabel} />
          <YAxis domain={[0, 100]} tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
          <Tooltip {...tooltipStyle} formatter={(value: number) => [`${value}%`, 'Score']} labelFormatter={formatDateLabel} />
          <Line type="monotone" dataKey="percentage" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function DailyActivityChart({ data }: { data: DailyActivity[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  if (data.length === 0) return null
  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">Daily Learning Activity</h3>
      <p className="text-xs text-foreground/40 mb-4">Last 14 days breakdown</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.08)" />
          <XAxis dataKey="date" tick={{ fill: '#718096', fontSize: 10 }} tickLine={false} axisLine={{ stroke: 'rgba(124,58,237,0.1)' }} tickFormatter={formatDateLabel} />
          <YAxis tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} labelFormatter={formatDateLabel} />
          <Legend wrapperStyle={{ fontSize: '11px', color: '#a0aec0' }} />
          <Bar dataKey="notes" name="Notes" stackId="a" fill="#7C3AED" radius={[2, 2, 0, 0]} />
          <Bar dataKey="quizzes" name="Quizzes" stackId="a" fill="#3B82F6" radius={[2, 2, 0, 0]} />
          <Bar dataKey="summaries" name="Summaries" stackId="a" fill="#06B6D4" radius={[2, 2, 0, 0]} />
          <Bar dataKey="chats" name="Chats" stackId="a" fill="#22C55E" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function MonthlyProgressChart({ data }: { data: MonthlyProgress[] }) {
  const { theme } = useTheme()
  const tooltipStyle = {
    contentStyle: {
      background: theme === 'light' ? '#ffffff' : '#1a1a2e',
      border: '1px solid rgba(124, 58, 237, 0.2)',
      borderRadius: '10px',
      fontSize: '13px',
      color: theme === 'light' ? '#0f172a' : '#e2e8f0',
    },
    itemStyle: { color: theme === 'light' ? '#0f172a' : '#e2e8f0' },
    labelStyle: { color: theme === 'light' ? '#475569' : '#a0aec0' },
  }

  if (data.length === 0) return null
  return (
    <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
      <h3 className="text-sm font-semibold text-foreground mb-1">Monthly Progress</h3>
      <p className="text-xs text-foreground/40 mb-4">6-month overview</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.08)" />
          <XAxis dataKey="month" tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'rgba(124,58,237,0.1)' }} />
          <YAxis tick={{ fill: '#718096', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip {...tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: '11px', color: '#a0aec0' }} />
          <Line type="monotone" dataKey="notes" name="Notes" stroke="#7C3AED" strokeWidth={2} dot={{ fill: '#7C3AED', r: 3 }} />
          <Line type="monotone" dataKey="quizzes" name="Quizzes" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 3 }} />
          <Line type="monotone" dataKey="studyHours" name="Study Hours" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E', r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Main Export ─────────────────────────────────────────────

export default function ChartsSection(props: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold font-heading text-foreground">📈 Charts & Analytics</h2>
        <p className="text-xs text-foreground/40 mt-0.5">Visualize your learning journey</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <StudyHoursChart data={props.studyHours} />
        <WeeklyNotesChart data={props.weeklyNotes} />
        <AiUsageChart data={props.aiUsage} />
        <QuizScoresChart data={props.quizScores} />
        <DailyActivityChart data={props.dailyActivity} />
        <MonthlyProgressChart data={props.monthlyProgress} />
      </div>
    </div>
  )
}