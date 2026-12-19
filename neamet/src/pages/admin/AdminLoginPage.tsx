import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { isSupabaseConfigured } from '../../lib/supabase'
import { Lock } from 'lucide-react'

export function AdminLoginPage() {
  const { signIn, user, isAdmin } = useAuth()
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && isAdmin) return <Navigate to="/admin" replace />

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await signIn(email, password)
    setBusy(false)
    if (error) setError(t('loginError') + (import.meta.env.DEV ? ` (${error})` : ''))
    else nav('/admin')
  }

  return (
    <div className="min-h-[70vh] bg-sand/30 px-4 py-16">
      <div className="mx-auto max-w-md border border-ink/10 bg-white p-8 shadow-soft sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush/40 text-rose">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-6 text-center font-serif text-3xl text-ink">{t('adminPanel')}</h1>
        <p className="mt-2 text-center text-sm text-ink/60">{t('signInNote')}</p>

        {!isSupabaseConfigured && (
          <div className="mt-6 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {lang === 'fa'
              ? 'سوپابیس پیکربندی نشده است. فایل .env را تنظیم کنید تا ورود مدیر فعال شود.'
              : 'Supabase is not configured. Set up your .env file to enable admin login.'}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <div>
            <label className="label-field">{t('email')}</label>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <label className="label-field">{t('password')}</label>
            <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy || !isSupabaseConfigured}>
            {busy ? t('loading') : t('login')}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-6 text-ink/50">{t('noAccountNote')}</p>
        <p className="mt-4 text-center">
          <Link to="/" className="text-xs uppercase tracking-[0.14em] text-ink/50 underline underline-offset-4 hover:text-ink">{t('backToSite')}</Link>
        </p>
      </div>
    </div>
  )
}
