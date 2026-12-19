import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Package, Settings, LogOut, ExternalLink, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { cn } from '../../lib/utils'

export function AdminLayout() {
  const { signOut, user } = useAuth()
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)

  const nav = [
    { to: '/admin', label: t('dashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: t('products'), icon: Package, end: false },
    { to: '/admin/settings', label: t('settings'), icon: Settings, end: false },
  ]

  const Nav = ({ mobile }: { mobile?: boolean }) => (
    <nav className="flex flex-col gap-1">
      {nav.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={() => mobile && setOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-4 py-3 text-sm transition',
              isActive ? 'bg-ink text-white' : 'text-ink/70 hover:bg-sand hover:text-ink'
            )
          }
        >
          <n.icon className="h-4 w-4" />
          <span>{n.label}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-[75vh] bg-[#F7F4EF]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4 border border-ink/10 bg-white px-4 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose">Neamet</p>
            <h1 className="font-serif text-2xl text-ink sm:text-3xl">{t('adminPanel')}</h1>
            <p className="mt-1 text-xs text-ink/50">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden items-center gap-2 border border-ink/15 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-ink/70 hover:text-ink sm:inline-flex">
              <ExternalLink className="h-3.5 w-3.5" /> {t('backToSite')}
            </Link>
            <button onClick={() => signOut()} className="hidden items-center gap-2 border border-ink/15 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-ink/70 hover:text-ink sm:inline-flex">
              <LogOut className="h-3.5 w-3.5" /> {t('logout')}
            </button>
            <button onClick={() => setOpen(v => !v)} className="inline-flex h-10 w-10 items-center justify-center border border-ink/15 lg:hidden">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mb-6 border border-ink/10 bg-white p-4 lg:hidden">
            <Nav mobile />
            <div className="mt-4 flex gap-2 border-t border-ink/10 pt-4">
              <Link to="/" className="btn-outline flex-1 !px-4 !py-3">{t('backToSite')}</Link>
              <button onClick={() => signOut()} className="btn-outline flex-1 !px-4 !py-3">{t('logout')}</button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="hidden border border-ink/10 bg-white p-4 lg:block self-start sticky top-28">
            <Nav />
            <div className="mt-6 border-t border-ink/10 pt-4">
              <Link to="/" className="flex items-center gap-3 px-4 py-3 text-sm text-ink/60 hover:text-ink">
                <ExternalLink className="h-4 w-4" /> {t('backToSite')}
              </Link>
            </div>
          </aside>
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
