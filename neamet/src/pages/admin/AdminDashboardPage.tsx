import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Tag, AlertTriangle, Star, Plus, ArrowRight, ArrowLeft } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { useSettings } from '../../lib/settings'
import { fetchProducts } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { Product } from '../../lib/types'
import { formatPrice } from '../../lib/utils'

export function AdminDashboardPage() {
  const { t, lang, dir } = useI18n()
  const { categories, settings } = useSettings()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    fetchProducts({ includeUnpublished: true })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const published = products.filter(p => p.published).length
  const outOfStock = products.filter(p => p.stock <= 0).length
  const featured = products.filter(p => p.featured).length

  const stats = [
    { label: t('totalProducts'), value: products.length, icon: Package, color: 'bg-blush/40 text-rose' },
    { label: t('publishedProducts'), value: published, icon: Star, color: 'bg-emerald-50 text-emerald-600' },
    { label: t('outOfStockCount'), value: outOfStock, icon: AlertTriangle, color: 'bg-amber-50 text-amber-600' },
    { label: t('categoriesCount'), value: categories.length, icon: Tag, color: 'bg-sand text-ink/70' },
  ]

  return (
    <div className="space-y-6">
      {!isSupabaseConfigured && (
        <div className="border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {t('supabaseWarning')}
        </div>
      )}

      <div className="border border-ink/10 bg-white p-6 sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-rose">{t('welcomeBack')}</p>
        <h2 className="mt-2 font-serif text-3xl text-ink">{t('dashboard')}</h2>
        <p className="mt-2 text-sm text-ink/60">{t('adminIntro')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/admin/products/new" className="btn-primary">
            <Plus className="h-4 w-4" /> {t('addProduct')}
          </Link>
          <Link to="/admin/products" className="btn-outline">
            {t('manageProducts')} <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-ink/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink/55">{s.label}</span>
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${s.color}`}><s.icon className="h-5 w-5" /></span>
            </div>
            <p className="mt-4 font-serif text-4xl text-ink">{loading ? '—' : s.value}</p>
          </div>
        ))}
      </div>

      <div className="border border-ink/10 bg-white">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <h3 className="font-serif text-xl text-ink">{lang === 'fa' ? 'آخرین محصولات' : 'Recent Products'}</h3>
          <Link to="/admin/products" className="text-xs uppercase tracking-[0.14em] text-rose hover:text-ink">{t('viewAll')}</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm rtl:text-right">
            <thead className="bg-sand/50 text-xs uppercase tracking-[0.12em] text-ink/55">
              <tr>
                <th className="px-6 py-3 font-medium">{t('products')}</th>
                <th className="px-6 py-3 font-medium">{t('price')}</th>
                <th className="px-6 py-3 font-medium">{t('stock')}</th>
                <th className="px-6 py-3 font-medium">{t('published')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-ink/50">{t('loading')}</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-ink/50">{t('noProducts')}</td></tr>
              ) : (
                products.slice(0, 6).map((p) => (
                  <tr key={p.id} className="border-t border-ink/5">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden bg-sand">
                          {p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <span className="font-medium text-ink">{lang === 'fa' ? (p.name_fa || p.name_en) : p.name_en}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-ink/70">{formatPrice(p.price, settings.currency)}</td>
                    <td className="px-6 py-4 text-ink/70">{p.stock}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${p.published ? 'bg-emerald-50 text-emerald-700' : 'bg-ink/5 text-ink/50'}`}>
                        {p.published ? (lang === 'fa' ? 'بله' : 'Yes') : (lang === 'fa' ? 'خیر' : 'No')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
