import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'

export function ProtectedRoute() {
  const { user, isAdmin, loading, adminLoading } = useAuth()
  const { t, lang } = useI18n()

  if (loading || adminLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-ink/50">{t('loading')}</div>
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-ink">{t('adminPanel')}</h1>
        <p className="mt-4 text-ink/70">
          {lang === 'fa'
            ? 'این حساب دسترسی مدیر ندارد. لطفاً با حساب مدیر وارد شوید.'
            : 'This account does not have admin access. Please sign in with an administrator account.'}
        </p>
        <p className="mt-6 text-sm text-ink/50">
          {lang === 'fa'
            ? 'بعد از ساخت حساب در سوپابیس، شناسه کاربر را در جدول admin_users اضافه کنید.'
            : 'After creating the user in Supabase Auth, add the user ID to the admin_users table.'}
        </p>
      </div>
    )
  }
  return <Outlet />
}
