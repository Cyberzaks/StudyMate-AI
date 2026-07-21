/**
 * StudyMate AI - Sidebar Navigation
 *
 * Sidebar shown on the dashboard after login.
 * Includes all navigation sections: Dashboard, My Notes, AI Summarizer,
 * Quiz Generator, Study Planner, AI Chat, Settings, and Logout.
 * On mobile, collapses into a hamburger overlay.
 */

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { APP_NAME } from '../../constants/config'
import AppLogo from '../ui/AppLogo'
import {
  FiHome,
  FiBarChart2,
  FiFileText,
  FiCpu,
  FiZap,
  FiCalendar,
  FiMessageSquare,
  FiSettings,
  FiUser,
  FiLogOut,
  FiX,
  FiMenu,
} from 'react-icons/fi'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
  { id: 'notes', label: 'My Notes', icon: FiFileText },
  { id: 'summarizer', label: 'AI Summarizer', icon: FiCpu },
  { id: 'quiz', label: 'Quiz Generator', icon: FiZap },
  { id: 'planner', label: 'Study Planner', icon: FiCalendar },
  { id: 'chat', label: 'AI Chat', icon: FiMessageSquare },
  { id: 'profile', label: 'Profile', icon: FiUser, path: '/profile' },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

export default function Sidebar({ activePage, onNavigate }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleNavClick = (item) => {
    if (item.path) {
      navigate(item.path)
    } else {
      onNavigate(item.id)
    }
    setIsMobileOpen(false)
  }

  const handleLogout = async () => {
    await signOut()
  }

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-card border border-border text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
        aria-label="Open menu"
      >
        <FiMenu size={22} />
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64
          bg-card border-r border-border
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <div>
            <AppLogo compact />
            <p className="mt-1 text-xs text-foreground/50">Your Smart Learning Partner</p>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1 rounded hover:bg-muted transition-colors duration-200 cursor-pointer text-foreground/60 hover:text-foreground"
            aria-label="Close menu"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = item.path
              ? location.pathname === item.path || location.pathname === `${item.path}/edit`
              : activePage === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`
                  w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-200 cursor-pointer
                  ${isActive
                    ? 'bg-primary/15 text-primary shadow-sm'
                    : 'text-foreground/60 hover:bg-muted hover:text-foreground'
                  }
                `}
                title={item.label}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </button>
            )
          })}
        </nav>

        {/* Logout button */}
        <div className="px-3 py-4 border-t border-border flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer"
          >
            <FiLogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
