import { Link } from 'react-router-dom'
import { Instagram, Phone, Mail, MapPin } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useSettings } from '../lib/settings'

export function Footer() {
  const { t, lang } = useI18n()
  const { settings } = useSettings()
  const name = lang === 'fa' ? settings.shop_name_fa : settings.shop_name_en
  const tagline = lang === 'fa' ? settings.tagline_fa : settings.tagline_en
  const address = lang === 'fa' ? settings.address_fa : settings.address_en

  return (
    <footer className="border-t border-ink/10 bg-[#F6F1EA]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-white font-serif text-2xl text-ink">
              {(name || 'N').charAt(0)}
            </div>
            <div>
              <div className="font-serif text-2xl text-ink">{name}</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-ink/50">{lang === 'fa' ? 'بوتیک زنانه' : "Women's Boutique"}</div>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-7 text-ink/70">{tagline || t('footerTagline')}</p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{t('quickLinks')}</h4>
          <ul className="mt-5 space-y-3 text-sm text-ink/70">
            <li><Link to="/" className="transition hover:text-ink">{t('home')}</Link></li>
            <li><Link to="/shop" className="transition hover:text-ink">{t('shop')}</Link></li>
            <li><Link to="/about" className="transition hover:text-ink">{t('about')}</Link></li>
            <li><Link to="/contact" className="transition hover:text-ink">{t('contact')}</Link></li>
            <li><Link to="/admin" className="transition hover:text-ink">{t('admin')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{t('contact')}</h4>
          <ul className="mt-5 space-y-3 text-sm text-ink/70">
            {settings.phone && (
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose" />
                <a href={`tel:${settings.phone}`} className="hover:text-ink" dir="ltr">{settings.phone}</a>
              </li>
            )}
            {settings.email && (
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose" />
                <a href={`mailto:${settings.email}`} className="hover:text-ink break-all">{settings.email}</a>
              </li>
            )}
            {address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose" />
                <span>{address}</span>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{t('followUs')}</h4>
          <p className="mt-5 text-sm leading-7 text-ink/70">
            {lang === 'fa' ? 'برای دیدن جدیدترین لباس‌ها ما را دنبال کنید.' : 'Follow along for new arrivals and style inspiration.'}
          </p>
          {settings.instagram && (
            <a
              href={settings.instagram}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-3 border border-ink/15 px-4 py-3 text-sm text-ink transition hover:border-rose hover:text-rose"
            >
              <Instagram className="h-4 w-4" />
              <span>Instagram</span>
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-ink/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-ink/55 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {name}. {t('rights')}</p>
          <p className="tracking-wide">{lang === 'fa' ? 'ساخته شده با عشق' : 'Made with care'}</p>
        </div>
      </div>
    </footer>
  )
}
