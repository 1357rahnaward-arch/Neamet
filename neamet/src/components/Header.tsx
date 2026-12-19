import { Link, NavLink } from 'react-router-dom'
import { Menu, X, ShoppingBag, Globe } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { cn } from '../lib/utils'

export function Header() {
  const { t, lang, setLang, dir } = useI18n()
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)

  const nav = [
    { to: '/', label: t('home') },
    { to: '/shop', label: t('shop') },
    { to: '/about', label: t('about') },
    { to: '/contact', label: t('contact') },
  ]

  const name = lang === 'fa' ? settings.shop_name_fa : settings.shop_name_en

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-white font-serif text-xl text-ink transition group-hover:border-rose">
            {(name || 'N').charAt(0)}
          </div>
          <div className="leading-tight">
            <div className="font-serif text-xl tracking-wide text-ink sm:text-2xl">{name || t('brand')}</div>
            <div className="hidden text-[10px] uppercase tracking-[0.28em] text-ink/50 sm:block">{lang === 'fa' ? 'بوتیک زنانه' : "Women's Boutique"}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                cn(
                  'text-xs font-medium uppercase tracking-[0.18em] transition hover:text-rose',
                  isActive ? 'text-ink' : 'text-ink/65'
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setLang(lang === 'en' ? 'fa' : 'en')}
            className="inline-flex items-center gap-2 border border-ink/15 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink/80 transition hover:border-ink/40"
            aria-label="Switch language"
            title={lang === 'en' ? 'دری' : 'English'}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'دری' : 'EN'}</span>
          </button>
          <Link
            to="/shop"
            className="hidden items-center gap-2 bg-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-ink/85 sm:inline-flex"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{t('shopNow')}</span>
          </Link>
          <button
            className="inline-flex h-10 w-10 items-center justify-center border border-ink/15 text-ink md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/10 bg-cream px-4 py-5 md:hidden">
          <nav className="flex flex-col gap-4">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn('text-sm uppercase tracking-[0.16em]', isActive ? 'text-ink' : 'text-ink/65')
                }
              >
                {n.label}
              </NavLink>
            ))}
            <Link to="/shop" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
              {t('shopNow')}
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
