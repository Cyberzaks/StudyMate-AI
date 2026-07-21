/**
 * StudyMate AI — Register Page
 *
 * Renders the registration form in a centered card layout.
 * Redirects authenticated users to the dashboard.
 */

import { useAuth } from '../contexts/AuthContext'
import RegisterForm from '../components/auth/RegisterForm'
import { Link, Navigate } from 'react-router-dom'
import AuthNavbar from '../components/layout/AuthNavbar'
import AppLogo from '../components/ui/AppLogo'

export default function Register() {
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
      <AuthNavbar hideSignIn hideGetStarted />
      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <AppLogo compact />
            </div>
            <h1 className="text-2xl font-heading font-bold text-gradient">Get Started</h1>
            <p className="mt-1 text-sm text-foreground/60">
              Create your StudyMate AI account
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8">
            <RegisterForm />
          </div>

          <p className="mt-6 text-center text-sm text-foreground/60">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors duration-200 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
