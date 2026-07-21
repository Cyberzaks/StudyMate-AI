/**
 * StudyMate AI — Forgot Password Form
 *
 * Email input to request a password reset email.
 * Shows loading state and success/error messages.
 */

import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { FiMail, FiArrowLeft } from 'react-icons/fi'
import { Link } from 'react-router-dom'

export default function ForgotPasswordForm() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    const { error: resetError } = await forgotPassword(email.trim())
    setLoading(false)

    if (resetError) {
      setError(resetError.message)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 mb-4">
          <FiMail size={28} className="text-emerald-400" />
        </div>
        <h2 className="text-lg font-semibold mb-2">Check Your Email</h2>
        <p className="text-sm text-foreground/60 leading-relaxed mb-6">
          We&apos;ve sent a password reset link to{' '}
          <strong className="text-foreground">{email}</strong>.
          Please check your inbox and follow the instructions.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline transition-colors duration-200"
        >
          <FiArrowLeft size={14} />
          Back to Sign In
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="text-center mb-2">
        <h2 className="text-lg font-semibold mb-1">Reset Password</h2>
        <p className="text-sm text-foreground/60">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      {/* Email field */}
      <div>
        <label htmlFor="forgot-email" className="block text-sm font-medium text-foreground/80 mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <FiMail
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
          />
          <input
            id="forgot-email"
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

      {/* Error message */}
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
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
            Sending…
          </span>
        ) : (
          'Send Reset Link'
        )}
      </button>

      {/* Back to login */}
      <p className="text-center text-sm text-foreground/60">
        Remember your password?{' '}
        <Link
          to="/login"
          className="text-primary font-medium hover:underline transition-colors duration-200"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}