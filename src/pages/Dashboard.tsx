/**
 * StudyMate AI — Dashboard Page
 *
 * The main authenticated area of the app.
 * Uses Sidebar for navigation, TopBar for header,
 * and renders the active page content.
 * Redirects unauthenticated users to the landing page.
 */

import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Sidebar from '../components/layout/Sidebar'
import TopBar from '../components/layout/TopBar'
import DashboardHome from '../components/dashboard/DashboardHome'
import NotesPage from '../components/dashboard/NotesPage'
import SummaryHistoryPage from '../components/dashboard/SummaryHistoryPage'
import QuizPage from '../components/dashboard/QuizPage'
import PlannerPage from '../components/dashboard/PlannerPage'
import ChatPage from '../components/dashboard/ChatPage'
import AnalyticsPage from '../components/analytics/AnalyticsPage'
import { Navigate } from 'react-router-dom'
import Settings from './Settings'

export default function Dashboard() {
  const { user, loading } = useAuth()
  const [activePage, setActivePage] = useState('dashboard')

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-foreground/50">Loading your dashboard…</p>
        </div>
      </div>
    )
  }

  // Not logged in — redirect to landing
  if (!user) {
    return <Navigate to="/" replace />
  }

  // Render the active page component
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardHome onNavigate={setActivePage} />
      case 'analytics':
        return <AnalyticsPage />
      case 'notes':
        return <NotesPage />
      case 'summarizer':
        return <SummaryHistoryPage />
      case 'quiz':
        return <QuizPage />
      case 'planner':
        return <PlannerPage />
      case 'chat':
        return <ChatPage />
      case 'settings':
        return <Settings />
      default:
        return <DashboardHome onNavigate={setActivePage} />
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top navigation bar */}
        <TopBar />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 animate-fade-in">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  )
}
