/**
 * StudyMate AI — Navigation Bar
 *
 * Sticky transparent navbar with logo, navigation links,
 * login/get-started buttons, and a mobile hamburger menu.
 */

import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { APP_NAME } from '../../constants/config'
import { useTheme } from '../../contexts/ThemeContext'
import AppLogo from '../ui/AppLogo'

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  // Only show landing nav styles when on the landing page
  const isLanding = location.pathname === '/'

  // Track scroll position for transparent -> solid navbar
  useEffect(() => {
    if (!isLanding) return

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isLanding])

  // Track active section for highlight
  useEffect(() => {
    if (!isLanding) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }
    )

    const sections = document.querySelectorAll('section[id]')
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isLanding])

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault()
    setIsMobileOpen(false)
    const targetId = href.replace('#', '')
    const target = document.getElementById(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const navBackground = isLanding
    ? isScrolled
      ? 'glass border-b border-primary/10 shadow-lg shadow-black/10'
      : 'bg-transparent'
    : 'glass border-b border-primary/10'

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBackground}`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group cursor-pointer"
            aria-label={`${APP_NAME} home`}
          >
            <AppLogo compact />
          </Link>

          {/* Desktop nav links */}
          <ul className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const sectionId = link.href.replace('#', '')
              const isActive = activeSection === sectionId
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'text-primary bg-primary/10'
                        : 'text-foreground/60 hover:text-foreground hover:bg-foreground/5'
                    }`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Desktop buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card/80 text-foreground/70 transition-all duration-200 hover:text-foreground hover:bg-muted"
              aria-label="Toggle theme"
              type="button"
            >
              {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
            </button>
            <Link
              to="/login"
              className="px-5 py-2 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground border border-border hover:border-primary/30 transition-all duration-200 cursor-pointer"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-primary hover:opacity-90 hover:shadow-lg hover:shadow-primary/20 transition-all duration-200 cursor-pointer"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors duration-200 cursor-pointer"
            aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileOpen}
          >
            {isMobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileOpen && (
        <div
          className="md:hidden glass border-t border-primary/10 animate-slide-down"
          role="menu"
        >
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="block px-4 py-3 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors duration-200 cursor-pointer"
                role="menuitem"
              >
                {link.label}
              </a>
            ))}
            <hr className="my-3 border-border/50" />
            <button
              onClick={() => {
                toggleTheme()
                setIsMobileOpen(false)
              }}
              className="flex w-full items-center justify-between px-4 py-3 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors duration-200 cursor-pointer"
              type="button"
            >
              <span>Theme</span>
              {theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}
            </button>
            <Link
              to="/login"
              className="block px-4 py-3 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/5 transition-colors duration-200 cursor-pointer"
              role="menuitem"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="block px-4 py-3 rounded-lg text-sm font-semibold text-white bg-primary hover:opacity-90 text-center transition-colors duration-200 cursor-pointer"
              role="menuitem"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
