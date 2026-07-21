/**
 * StudyMate AI — Login Page
 *
 * Renders the login form in a centered card layout.
 * Redirects authenticated users to the dashboard.
 */

import { useAuth } from '../contexts/AuthContext'
import LoginForm from '../components/auth/LoginForm'
import { Link, Navigate } from 'react-router-dom'
import AuthNavbar from '../components/layout/AuthNavbar'
import AppLogo from '../components/ui/AppLogo'

export default function Login() {
  const { user, loading } = useAuth()

  // Show a loading spinner while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Already logged in — redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen bg-background">
      <AuthNavbar hideGetStarted />
      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <AppLogo compact />
            </div>
            <h1 className="text-2xl font-heading font-bold text-gradient">Welcome Back</h1>
            <p className="mt-1 text-sm text-foreground/60">
              Sign in to your StudyMate AI account
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-sm text-foreground/60">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-primary transition-colors duration-200 hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
