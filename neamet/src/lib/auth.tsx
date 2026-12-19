import React, { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'

type AuthCtx = {
  user: User | null
  session: Session | null
  loading: boolean
  adminLoading: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [adminLoading, setAdminLoading] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  const checkAdmin = async (u: User | null) => {
    if (!u || !isSupabaseConfigured) { setIsAdmin(false); return false }
    setAdminLoading(true)
    try {
      // Admin status is determined by presence in admin_users table (RLS-protected).
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', u.id)
        .maybeSingle()
      const ok = !error && !!data
      setIsAdmin(ok)
      return ok
    } finally {
      setAdminLoading(false)
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return }
    let mounted = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      const u = data.session?.user ?? null
      setSession(data.session)
      setUser(u)
      await checkAdmin(u)
      if (mounted) setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, sess) => {
      const u = sess?.user ?? null
      setSession(sess)
      setUser(u)
      await checkAdmin(u)
      if (mounted) setLoading(false)
    })
    return () => { mounted = false; sub.subscription.unsubscribe() }
  }, [])

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) return { error: 'Supabase is not configured.' }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    // ensure admin check completes before returning so UI can redirect safely
    await checkAdmin(data.user ?? null)
    return { error: null }
  }

  const signOut = async () => {
    if (!isSupabaseConfigured) return
    await supabase.auth.signOut()
    setIsAdmin(false)
    setUser(null)
    setSession(null)
  }

  return <Ctx.Provider value={{ user, session, loading, adminLoading, isAdmin, signIn, signOut }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth must be used within AuthProvider')
  return v
}
