/**
 * StudyMate AI — Dashboard Home
 *
 * The main landing page inside the dashboard, shown right after login.
 * Displays welcome message, stats cards, recent activity,
 * and quick action buttons.
 */

import { useAuth } from '../../contexts/AuthContext'
import DashboardCards from './DashboardCards'
import RecentActivity from './RecentActivity'
import {
  FiFileText,
  FiCpu,
  FiZap,
  FiMessageSquare,
  FiCalendar,
  FiArrowRight,
} from 'react-icons/fi'

const QUICK_ACTIONS = [
  { id: 'notes', label: 'Upload Note', icon: FiFileText, desc: 'Upload your study material' },
  { id: 'summarizer', label: 'Summarize Notes', icon: FiCpu, desc: 'Let AI summarize for you' },
  { id: 'quiz', label: 'Generate Quiz', icon: FiZap, desc: 'Test your knowledge' },
  { id: 'chat', label: 'Ask AI', icon: FiMessageSquare, desc: 'Get instant answers' },
  { id: 'planner', label: 'Create Study Plan', icon: FiCalendar, desc: 'Build a schedule' },
]

export default function DashboardHome({ onNavigate }) {
  const { user } = useAuth()

  // Get display name from user_metadata or email
  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student'

  return (
    <div className="w-full space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold">
            Welcome back, {displayName.split(' ')[0]}!
          </h1>
          <p className="text-foreground/60 mt-1 text-sm sm:text-base">
            Ready to continue your learning journey? Here&apos;s your overview.
          </p>
        </div>
        <span className="text-xs text-foreground/40 bg-card border border-border px-3 py-1.5 rounded-full self-start">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>

      {/* Dashboard stat cards */}
      <DashboardCards />

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-heading font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.id}
                onClick={() => onNavigate?.(action.id)}
                className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-sm hover:shadow-primary/5 transition-all duration-300 text-left cursor-pointer group"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-105 transition-all duration-300">
                  <Icon size={19} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">{action.label}</p>
                  <p className="text-xs text-foreground/50 mt-0.5 truncate">{action.desc}</p>
                </div>
                <FiArrowRight size={15} className="text-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-300 flex-shrink-0" />
              </button>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  )
}
