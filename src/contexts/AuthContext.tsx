import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextValue {
  session: Session | null
  userId: string | null
  loading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

/**
 * Anonymous guest session bootstrap, per spec §3.5:
 * - Check for an existing session first.
 * - Only call signInAnonymously() if there isn't one, and only once.
 *   Calling it unconditionally would mint a new identity (and orphan
 *   the user's data) on every page load.
 * - Supabase persists the JWT in localStorage and auto-refreshes it,
 *   so a returning visitor in the same browser keeps the same identity.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasAttemptedSignIn = useRef(false)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const { data, error: getSessionError } = await supabase.auth.getSession()
      if (cancelled) return

      if (getSessionError) {
        setError(getSessionError.message)
        setLoading(false)
        return
      }

      if (data.session) {
        setSession(data.session)
        setLoading(false)
        return
      }

      if (hasAttemptedSignIn.current) return
      hasAttemptedSignIn.current = true

      const { data: signInData, error: signInError } = await supabase.auth.signInAnonymously()
      if (cancelled) return

      if (signInError) {
        setError(signInError.message)
      } else {
        setSession(signInData.session)
      }
      setLoading(false)
    }

    bootstrap()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ session, userId: session?.user.id ?? null, loading, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
