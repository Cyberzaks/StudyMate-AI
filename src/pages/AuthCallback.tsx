/**
 * StudyMate AI — Auth Callback
 *
 * Handles the OAuth redirect returned by Supabase and sends the user
 * to the dashboard once the browser session is available.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase/client'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const completeOAuth = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession()

      if (!isMounted) {
        return
      }

      if (sessionError) {
        setError('Google sign-in could not be completed. Please try again.')
        return
      }

      if (data?.session?.user) {
        navigate('/dashboard', { replace: true })
        return
      }

      setError('Google sign-in was not completed. Please try again.')
    }

    completeOAuth()

    return () => {
      isMounted = false
    }
  }, [navigate])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-2xl shadow-black/20">
        {error ? (
          <>
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/login', { replace: true })}
              className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-all duration-200"
            >
              Back to Login
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
            <h1 className="text-lg font-semibold text-foreground">Finishing sign in…</h1>
            <p className="mt-2 text-sm text-foreground/60">
              You’ll be redirected back to your dashboard in a moment.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
