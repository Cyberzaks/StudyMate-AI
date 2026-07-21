/**
 * StudyMate AI — Forgot Password Page
 *
 * Renders the forgot password form in a centered card layout.
 * Redirects authenticated users to the dashboard.
 */

import { useAuth } from '../contexts/AuthContext'
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm'
import { Navigate } from 'react-router-dom'
import AppLogo from '../components/ui/AppLogo'

export default function ForgotPassword() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Branding at top */}
        <div className="text-center mb-8">
          <div className="mb-4 flex justify-center">
            <AppLogo compact={false} />
          </div>
          <p className="text-sm text-foreground/60 mt-1">
            Reset your password
          </p>
        </div>

        {/* Forgot password form */}
        <div className="bg-card border border-border rounded-2xl p-8">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  )
}