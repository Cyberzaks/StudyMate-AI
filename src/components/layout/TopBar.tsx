/**
 * StudyMate AI — Dashboard Top Navigation Bar
 *
 * Shows user avatar, welcome message, notification icon,
 * theme toggle placeholder, and profile menu with logout.
 */

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import AppLogo from '../ui/AppLogo'
import { FiBell, FiSun, FiMoon, FiChevronDown, FiUser, FiLogOut, FiSettings, FiCheckCircle } from 'react-icons/fi'

type NotificationItem = {
  id: number
  title: string
  message: string
  time: string
  read: boolean
}

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: 'Study plan updated',
    message: 'Your planner now includes a fresh session for tomorrow.',
    time: '5m ago',
    read: false,
  },
  {
    id: 2,
    title: 'Weekly summary ready',
    message: 'A new recap of your progress is available to review.',
    time: '1h ago',
    read: false,
  },
]

const STORAGE_KEY = 'studymate-notifications'

const getStoredNotifications = () => {
  if (typeof window === 'undefined') {
    return initialNotifications
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return initialNotifications
    }

    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : initialNotifications
  } catch {
    return initialNotifications
  }
}

export default function TopBar() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [isNotificationsClosing, setIsNotificationsClosing] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(getStoredNotifications)
  const menuRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const avatarLetter = (user?.user_metadata?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase()
  const unreadCount = notifications.filter((item) => !item.read).length

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node

      if (menuRef.current && !menuRef.current.contains(target)) {
        setProfileOpen(false)
      }

      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setIsNotificationsClosing(true)
        setNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications))
    }
  }, [notifications])

  useEffect(() => {
    if (!user) {
      return
    }

    const userSeedKey = `${STORAGE_KEY}-seeded-${user.id || user.email || 'guest'}`
    const hasWelcome = window.localStorage.getItem(userSeedKey)

    if (!hasWelcome) {
      const welcomeNotification: NotificationItem = {
        id: Date.now(),
        title: 'Welcome aboard',
        message: 'Your StudyMate workspace is ready. Start with a note, quiz, or study plan.',
        time: 'Just now',
        read: false,
      }

      setNotifications((current) => {
        const alreadyHasWelcome = current.some((item) => item.title === 'Welcome aboard')
        return alreadyHasWelcome ? current : [welcomeNotification, ...current]
      })

      window.localStorage.setItem(userSeedKey, 'true')
    }
  }, [user])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  const closeNotifications = () => {
    if (!notificationsOpen) {
      return
    }

    setIsNotificationsClosing(true)

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
    }

    closeTimerRef.current = window.setTimeout(() => {
      setNotificationsOpen(false)
      setIsNotificationsClosing(false)
      closeTimerRef.current = null
    }, 180)
  }

  const handleLogout = async () => {
    setProfileOpen(false)
    await signOut()
  }

  const toggleNotificationRead = (id: number) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: !item.read } : item))
    )
  }

  const markAllAsRead = () => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }

  const openProfile = () => {
    setProfileOpen(false)
    setNotificationsOpen(false)
    navigate('/profile')
  }

  const openSettings = () => {
    setProfileOpen(false)
    setNotificationsOpen(false)
    navigate('/settings')
  }

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        {/* Left — Brand + welcome message (hidden on smallest screens) */}
        <div className="hidden sm:flex sm:items-center sm:gap-3">
          <AppLogo compact className="shrink-0" />
          <p className="text-sm text-foreground/50">
            Welcome back,{' '}
            <span className="font-semibold text-foreground">{displayName}</span>
          </p>
        </div>

        {/* Right — Actions */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Notification icon */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => {
                setNotificationsOpen((current) => !current)
                setIsNotificationsClosing(false)
              }}
              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-muted border border-border hover:border-primary/20 transition-all duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <FiBell size={17} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className={`absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-card shadow-xl shadow-black/20 py-2 ${isNotificationsClosing ? 'animate-fade-out' : 'animate-scale-in'}`}>
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Notifications</p>
                    <p className="text-xs text-foreground/50">Stay on top of your study flow</p>
                  </div>
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-primary hover:underline"
                    type="button"
                  >
                    Mark all read
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-foreground/50">You are all caught up.</p>
                  ) : (
                    notifications.map((item) => (
                      <div key={item.id} className={`border-b border-border/60 px-4 py-3 ${item.read ? 'bg-transparent' : 'bg-primary/5'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">{item.title}</p>
                            <p className="mt-1 text-sm text-foreground/60">{item.message}</p>
                            <p className="mt-1 text-xs text-foreground/40">{item.time}</p>
                          </div>
                          <button
                            onClick={() => toggleNotificationRead(item.id)}
                            className="rounded-full p-1 text-foreground/40 transition-colors hover:bg-muted hover:text-primary"
                            aria-label={item.read ? 'Mark as unread' : 'Mark as read'}
                            type="button"
                          >
                            <FiCheckCircle size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-muted border border-border hover:border-primary/20 transition-all duration-200 cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {/* Profile menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all duration-200 cursor-pointer"
              aria-label="Profile menu"
              aria-expanded={profileOpen}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold shadow-sm">
                {avatarLetter}
              </div>
              <FiChevronDown
                size={14}
                className={`text-foreground/40 transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown menu */}
            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-card border border-border shadow-xl shadow-black/20 py-1.5 animate-scale-in origin-top-right">
                {/* User info at top */}
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {user?.user_metadata?.full_name || 'User'}
                  </p>
                  <p className="text-xs text-foreground/50 truncate mt-0.5">
                    {user?.email}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    onClick={openProfile}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground/70 hover:text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
                  >
                    <FiUser size={15} className="text-foreground/40" />
                    Profile
                  </button>
                  <button
                    onClick={openSettings}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground/70 hover:text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
                  >
                    <FiSettings size={15} className="text-foreground/40" />
                    Settings
                  </button>
                </div>

                <div className="border-t border-border pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors duration-200 cursor-pointer"
                  >
                    <FiLogOut size={15} />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}