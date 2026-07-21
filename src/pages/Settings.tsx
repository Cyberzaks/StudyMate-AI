import { useTheme } from '../contexts/ThemeContext'
import { Link } from 'react-router-dom'
import { FiBell, FiMoon, FiSun, FiShield, FiInfo, FiTrash2, FiArrowLeft } from 'react-icons/fi'

export default function Settings() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground/70 transition-colors hover:bg-muted">
            <FiArrowLeft size={18} />
          </Link>
          <div>
            <p className="text-sm font-medium text-primary">Settings</p>
            <h1 className="text-2xl font-semibold text-foreground">Manage your experience</h1>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Preferences</h2>
                <p className="text-sm text-foreground/60">Adjust the app to match your workflow.</p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background/70 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Theme</p>
                  <p className="text-xs text-foreground/50">Switch between light and dark mode.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-background/70 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Notifications</p>
                  <p className="text-xs text-foreground/50">Show study reminders and updates.</p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" className="peer sr-only" defaultChecked />
                  <div className="h-6 w-11 rounded-full bg-border peer-checked:bg-primary transition-colors" />
                  <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-background/70 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Email notifications</p>
                  <p className="text-xs text-foreground/50">Receive weekly summaries and planner alerts.</p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" className="peer sr-only" defaultChecked />
                  <div className="h-6 w-11 rounded-full bg-border peer-checked:bg-primary transition-colors" />
                  <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <FiInfo size={16} className="text-primary" />
                About StudyMate AI
              </div>
              <p className="mt-3 text-sm text-foreground/60">
                StudyMate AI helps you turn notes, plans, quizzes, and summaries into a smarter study routine.
              </p>
              <div className="mt-4 flex items-center justify-between text-sm text-foreground/60">
                <span>Version</span>
                <span className="font-medium text-foreground">1.0.0</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm text-foreground/60">
                <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>
                <a href="/terms" className="text-primary hover:underline">Terms</a>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <FiShield size={16} className="text-primary" />
                Account
              </div>
              <p className="mt-3 text-sm text-foreground/60">This account can be managed from your Supabase authentication profile.</p>
              <button className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-sm font-medium text-foreground/60 transition-colors hover:bg-muted" disabled>
                <FiTrash2 size={15} />
                Delete account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
