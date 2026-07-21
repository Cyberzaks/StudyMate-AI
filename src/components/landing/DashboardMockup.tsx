/**
 * StudyMate AI — Dashboard Mockup Illustration
 *
 * A realistic product preview shown in the hero section.
 * Built with pure CSS/HTML — no external images needed.
 * Shows: sidebar, notes card, quiz card, chat card, planner card,
 * and a stats summary.
 */

import {
  FiFileText,
  FiZap,
  FiMessageSquare,
  FiCalendar,
  FiBarChart2,
  FiCheckCircle,
  FiClock,
  FiStar,
} from 'react-icons/fi'

/** A single mini-card inside the mockup content area */
function MockupFeatureCard({
  icon: Icon,
  label,
  sublabel,
  accent = 'primary',
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  label: string
  sublabel: string
  accent?: 'primary' | 'blue' | 'green'
}) {
  const accentMap: Record<string, string> = {
    primary: 'bg-primary/15 text-primary border-primary/20',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/15 text-green-400 border-green-500/20',
  }

  return (
    <div className="mockup-card flex items-center gap-3 p-3 cursor-pointer">
      <div
        className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center border ${accentMap[accent]}`}
      >
        <Icon size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-foreground/90 truncate">
          {label}
        </p>
        <p className="text-[10px] text-foreground/40 truncate">{sublabel}</p>
      </div>
    </div>
  )
}

export default function DashboardMockup() {
  return (
    <div className="mockup-window w-full max-w-[520px] mx-auto animate-float">
      {/* Title bar with traffic light dots */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-primary/10 bg-black/30">
        <span className="mockup-dot bg-red-500/70" />
        <span className="mockup-dot bg-yellow-500/70" />
        <span className="mockup-dot bg-green-500/70" />
        <span className="ml-3 text-[11px] text-foreground/30 font-mono tracking-tight">
          studymate.app / dashboard
        </span>
        {/* Status indicator */}
        <span className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-status-pulse" />
          <span className="text-[10px] text-foreground/40 hidden sm:inline">
            AI Active
          </span>
        </span>
      </div>

      {/* Body: sidebar + content */}
      <div className="flex min-h-[380px] sm:min-h-[420px]">
        {/* Sidebar */}
        <div className="mockup-sidebar w-14 sm:w-16 flex flex-col items-center py-4 gap-4 flex-shrink-0">
          {[FiFileText, FiZap, FiMessageSquare, FiCalendar, FiBarChart2].map(
            (Icon, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200 ${
                  i === 0
                    ? 'bg-primary/20 text-primary'
                    : 'text-foreground/30 hover:text-foreground/60 hover:bg-foreground/5'
                }`}
              >
                <Icon size={15} />
              </div>
            )
          )}
        </div>

        {/* Main content area */}
        <div className="flex-1 p-3 sm:p-4 space-y-3">
          {/* Welcome row */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs text-foreground/40 font-medium">Welcome back</p>
              <p className="text-sm font-bold text-foreground/90">Alex 👋</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-md bg-primary/10 text-[10px] font-semibold text-primary">
                PRO
              </span>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: FiCheckCircle, value: '12', label: 'Notes', accent: 'text-primary' },
              { icon: FiStar, value: '8', label: 'Quizzes', accent: 'text-blue-400' },
              { icon: FiClock, value: '5h', label: 'Studied', accent: 'text-green-400' },
            ].map((stat, i) => (
              <div
                key={i}
                className="mockup-card p-2.5 flex flex-col items-center text-center cursor-pointer"
              >
                <stat.icon size={13} className={`${stat.accent} mb-1`} />
                <span className="text-sm font-bold text-foreground/90">
                  {stat.value}
                </span>
                <span className="text-[9px] text-foreground/40">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Feature cards */}
          <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-wider mt-1">
            Quick Actions
          </p>
          <div className="grid grid-cols-2 gap-2">
            <MockupFeatureCard
              icon={FiFileText}
              label="Notes Summarizer"
              sublabel="2 pending summaries"
              accent="primary"
            />
            <MockupFeatureCard
              icon={FiZap}
              label="Quiz Generator"
              sublabel="Biology quiz ready"
              accent="blue"
            />
            <MockupFeatureCard
              icon={FiMessageSquare}
              label="AI Chatbot"
              sublabel="Ask anything..."
              accent="green"
            />
            <MockupFeatureCard
              icon={FiCalendar}
              label="Study Planner"
              sublabel="3 tasks today"
              accent="primary"
            />
          </div>

          {/* Bottom progress bar */}
          <div className="mt-2 pt-2 border-t border-primary/5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] text-foreground/40">
                Weekly Progress
              </span>
              <span className="text-[10px] font-semibold text-primary">
                72%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-foreground/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-blue-500"
                style={{ width: '72%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}