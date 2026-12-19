import { useEffect, useState } from 'react'
import { useI18n } from '../../lib/i18n'
import { useSettings } from '../../lib/settings'
import { saveSettingsRow } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { SiteSettings } from '../../lib/types'

export function AdminSettingsPage() {
  const { t, lang } = useI18n()
  const { settings, refresh } = useSettings()
  const [form, setForm] = useState<SiteSettings>(settings)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => { setForm(settings) }, [settings])

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setForm(f => ({ ...f, [k]: v }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isSupabaseConfigured) { setErr(lang === 'fa' ? 'ابتدا سوپابیس را تنظیم کنید.' : 'Configure Supabase first.'); return }
    setSaving(true); setMsg(''); setErr('')
    try {
      await saveSettingsRow(form)
      await refresh()
      setMsg(t('saved'))
    } catch (e: any) {
      setErr(e.message || t('somethingWrong'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="border border-ink/10 bg-white p-6">
        <h2 className="font-serif text-3xl text-ink">{t('shopSettings')}</h2>
        <p className="mt-1 text-sm text-ink/55">{lang === 'fa' ? 'اطلاعات فروشگاه خود را اینجا ویرایش کنید.' : 'Update your shop details shown across the website.'}</p>
      </div>

      {err && <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}
      {msg && <div className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg}</div>}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="border border-ink/10 bg-white p-6 space-y-5">
          <h3 className="font-serif text-xl text-ink">{lang === 'fa' ? 'اطلاعات عمومی' : 'General'}</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('storeName')}</label>
              <input className="input-field" value={form.shop_name_en} onChange={e => set('shop_name_en', e.target.value)} />
            </div>
            <div>
              <label className="label-field">{t('storeNameFa')}</label>
              <input className="input-field" dir="rtl" value={form.shop_name_fa} onChange={e => set('shop_name_fa', e.target.value)} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('taglineEn')}</label>
              <input className="input-field" value={form.tagline_en} onChange={e => set('tagline_en', e.target.value)} />
            </div>
            <div>
              <label className="label-field">{t('taglineFa')}</label>
              <input className="input-field" dir="rtl" value={form.tagline_fa} onChange={e => set('tagline_fa', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label-field">{t('descEn')}</label>
            <textarea className="input-field min-h-[100px]" value={form.description_en} onChange={e => set('description_en', e.target.value)} />
          </div>
          <div>
            <label className="label-field">{t('descFa')}</label>
            <textarea className="input-field min-h-[100px]" dir="rtl" value={form.description_fa} onChange={e => set('description_fa', e.target.value)} />
          </div>
        </div>

        <div className="border border-ink/10 bg-white p-6 space-y-5">
          <h3 className="font-serif text-xl text-ink">{t('contact')}</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('whatsappNumber')}</label>
              <input className="input-field" value={form.whatsapp_number} onChange={e => set('whatsapp_number', e.target.value)} placeholder="+937XXXXXXXX" dir="ltr" />
              <p className="mt-2 text-xs text-ink/45">{lang === 'fa' ? 'شماره با کد کشور، بدون فاصله. مثال: 93700123456+' : 'Include country code, no spaces. Example: +93700123456'}</p>
            </div>
            <div>
              <label className="label-field">{t('phone')}</label>
              <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} dir="ltr" />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('email')}</label>
              <input type="email" className="input-field" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            <div>
              <label className="label-field">{t('instagram')}</label>
              <input className="input-field" value={form.instagram} onChange={e => set('instagram', e.target.value)} placeholder="https://instagram.com/yourshop" />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('addressEn')}</label>
              <input className="input-field" value={form.address_en} onChange={e => set('address_en', e.target.value)} />
            </div>
            <div>
              <label className="label-field">{t('addressFa')}</label>
              <input className="input-field" dir="rtl" value={form.address_fa} onChange={e => set('address_fa', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="border border-ink/10 bg-white p-6 space-y-5">
          <h3 className="font-serif text-xl text-ink">{lang === 'fa' ? 'ظاهر و واحد پول' : 'Appearance & Currency'}</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field">{t('currency')}</label>
              <input className="input-field" value={form.currency} onChange={e => set('currency', e.target.value)} placeholder="AFN" />
            </div>
            <div>
              <label className="label-field">{t('heroImageUrl')}</label>
              <input className="input-field" value={form.hero_image} onChange={e => set('hero_image', e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? t('loading') : t('saveSettings')}</button>
        </div>
      </form>
    </div>
  )
}
