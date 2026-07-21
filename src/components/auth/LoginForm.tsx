/**
 * StudyMate AI — Login Form
 *
 * Email + password login form with loading state, error display,
 * forgot password link, and email validation.
 * Uses the AuthContext signIn function for Supabase authentication.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { FiMail, FiLock, FiEye, FiEyeOff, FiChrome } from 'react-icons/fi'

export default function LoginForm() {
  const { signIn, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Email validation
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    if (!validateEmail(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    // Password validation
    if (!password) {
      setError('Please enter your password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    const { error: signInError } = await signIn(email.trim(), password)
    setLoading(false)

    if (signInError) {
      // Friendly error messages
      switch (signInError.message) {
        case 'Invalid login credentials':
          setError('Invalid email or password. Please try again.')
          break
        case 'Email not confirmed':
          setError('Please confirm your email address before signing in. Check your inbox for the confirmation link.')
          break
        default:
          setError(signInError.message)
      }
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    setSuccess(null)
    setGoogleLoading(true)
    const { error: googleError } = await signInWithGoogle()
    setGoogleLoading(false)

    if (googleError) {
      switch (googleError.message) {
        case 'OAuth provider not configured':
          setError('Google sign-in is not available right now. Please try again later.')
          break
        default:
          setError('Google sign-in could not be completed. Please try again.')
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Email field */}
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <FiMail
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="login-email"
            type="email"
            placeholder="you@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted border border-border text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
            autoComplete="email"
            disabled={loading}
          />
        </div>
      </div>

      {/* Password field */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="login-password" className="block text-sm font-medium text-foreground/80">
            Password
          </label>
          <Link
            to="/forgot-password"
            className="text-xs text-primary font-medium hover:underline transition-colors duration-200"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <FiLock
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-muted border border-border text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
            autoComplete="current-password"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/60 transition-colors duration-200 cursor-pointer"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-sm text-primary">
          {success}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Signing in…
          </span>
        ) : (
          'Sign In'
        )}
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-foreground/40">or</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading || googleLoading}
        className="w-full py-2.5 rounded-lg bg-card border border-border text-foreground font-medium text-sm hover:border-primary/40 hover:text-primary transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {googleLoading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            Connecting…
          </span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            <FiChrome size={16} />
            Continue with Google
          </span>
        )}
      </button>
    </form>
  )
}
