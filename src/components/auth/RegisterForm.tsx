/**
 * StudyMate AI — Register Form
 *
 * Registration form with Full Name, Email, Password, Confirm Password.
 * Uses the AuthContext signUp function with user_metadata for full name.
 */

import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser, FiCheck, FiChrome } from 'react-icons/fi'

export default function RegisterForm() {
  const { signUp, signInWithGoogle } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Full name validation
    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (fullName.trim().length < 2) {
      setError('Name must be at least 2 characters.')
      return
    }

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
      setError('Please enter a password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    // Confirm password
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const { error: signUpError } = await signUp(email.trim(), password, fullName.trim())
    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
    } else {
      setSuccess(
        'Account created! Check your email for a confirmation link to complete registration.'
      )
      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
    }
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading || googleLoading}
        className="w-full py-2.5 rounded-lg bg-card border border-border text-foreground font-medium text-sm hover:border-primary/40 hover:text-primary transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {googleLoading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            Redirecting to Google…
          </span>
        ) : (
          <span className="inline-flex items-center justify-center gap-2">
            <FiChrome size={16} />
            Continue with Google
          </span>
        )}
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-[0.2em]">
          <span className="bg-card px-3 text-foreground/40">OR</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
      {/* Full Name field */}
      <div>
        <label htmlFor="reg-name" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Full Name
        </label>
        <div className="relative">
          <FiUser
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="reg-name"
            type="text"
            placeholder="John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted border border-border text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
            autoComplete="name"
            disabled={loading}
          />
        </div>
      </div>

      {/* Email field */}
      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <FiMail
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="reg-email"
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
        <label htmlFor="reg-password" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Password
        </label>
        <div className="relative">
          <FiLock
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-muted border border-border text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
            autoComplete="new-password"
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

      {/* Confirm password field */}
      <div>
        <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Confirm Password
        </label>
        <div className="relative">
          <FiLock
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="reg-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-muted border border-border text-foreground placeholder:text-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
            autoComplete="new-password"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/60 transition-colors duration-200 cursor-pointer"
            tabIndex={-1}
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            {showConfirmPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        </div>
      </div>

      {/* Password strength hint */}
      {password && password.length > 0 && password.length < 6 && (
        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          Password must be at least 6 characters.
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400">
          <div className="flex items-start gap-3">
            <FiCheck size={18} className="flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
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
            Creating account…
          </span>
        ) : (
          'Create Account'
        )}
      </button>
    </form>
    </div>
  )
}
