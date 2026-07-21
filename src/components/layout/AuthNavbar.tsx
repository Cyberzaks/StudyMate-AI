import { Link, useLocation } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'
import { useEffect, useState } from 'react'
import { useTheme } from '../../contexts/ThemeContext'
import AppLogo from '../ui/AppLogo'

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'How it Works', href: '/#how-it-works' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Contact', href: '/#contact' },
]

export default function AuthNavbar({ hideGetStarted = false, hideSignIn = false }: { hideGetStarted?: boolean; hideSignIn?: boolean }) {
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register'
    }
    return location.pathname === '/login' || location.pathname === '/register' ? false : false
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2" aria-label="StudyMate AI home">
          <AppLogo compact className="" />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const href = link.href
            const active = href === '/' ? location.pathname === '/' : false
            return (
              <Link
                key={link.label}
                to={href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-foreground/70 hover:bg-muted hover:text-foreground'}`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground/70 transition-colors hover:bg-muted"
            aria-label="Toggle theme"
            type="button"
          >
            {theme === 'dark' ? <FiMenu size={18} /> : <FiMenu size={18} />}
          </button>
          {!hideSignIn && (
            <Link to="/login" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted">
              Sign In
            </Link>
          )}
          {!hideGetStarted && (
            <Link to="/register" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90">
              Get Started
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground/70 transition-colors hover:bg-muted"
            aria-label="Toggle theme"
            type="button"
          >
            {theme === 'dark' ? <FiMenu size={18} /> : <FiMenu size={18} />}
          </button>
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground/70 transition-colors hover:bg-muted"
            aria-label="Toggle menu"
            type="button"
          >
            {mobileOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card/90 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link key={link.label} to={link.href} className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-muted hover:text-foreground">
                {link.label}
              </Link>
            ))}
            {!hideSignIn && (
              <Link to="/login" className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-muted">
                Sign In
              </Link>
            )}
            {!hideGetStarted && (
              <Link to="/register" className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white text-center">
                Get Started
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
