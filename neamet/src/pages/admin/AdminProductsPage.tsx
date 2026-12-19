import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { useSettings } from '../../lib/settings'
import { fetchProducts, deleteProduct } from '../../lib/api'
import { formatPrice } from '../../lib/utils'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { Product } from '../../lib/types'

export function AdminProductsPage() {
  const { t, lang } = useI18n()
  const { settings } = useSettings()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await fetchProducts({ includeUnpublished: true })
      setProducts(data)
    } catch (e: any) {
      setMsg(e.message || t('somethingWrong'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const onDelete = async (p: Product) => {
    if (!isSupabaseConfigured) { setMsg(lang === 'fa' ? 'ابتدا سوپابیس را تنظیم کنید.' : 'Configure Supabase first.'); return }
    if (!confirm(t('confirmDelete'))) return
    setBusy(p.id)
    setMsg('')
    try {
      await deleteProduct(p.id)
      setProducts((prev) => prev.filter(x => x.id !== p.id))
      setMsg(t('productDeleted'))
    } catch (e: any) {
      setMsg(e.message || t('somethingWrong'))
    } finally {
      setBusy(null)
    }
  }

  const filtered = products.filter(p => {
    if (!q) return true
    const s = q.toLowerCase()
    return (p.name_en + ' ' + p.name_fa + ' ' + p.slug).toLowerCase().includes(s)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border border-ink/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl text-ink">{t('manageProducts')}</h2>
          <p className="mt-1 text-sm text-ink/55">{lang === 'fa' ? 'محصولات خود را اضافه، ویرایش و حذف کنید.' : 'Add, edit, and remove products from your shop.'}</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary self-start">
          <Plus className="h-4 w-4" /> {t('addProduct')}
        </Link>
      </div>

      {msg && <div className="border border-ink/10 bg-white px-4 py-3 text-sm text-ink/80">{msg}</div>}

      <div className="border border-ink/10 bg-white">
        <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-4">
          <Search className="h-4 w-4 text-ink/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchProducts')}
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm rtl:text-right">
            <thead className="bg-sand/50 text-xs uppercase tracking-[0.12em] text-ink/55">
              <tr>
                <th className="px-5 py-3 font-medium">{t('products')}</th>
                <th className="px-5 py-3 font-medium">{t('category')}</th>
                <th className="px-5 py-3 font-medium">{t('price')}</th>
                <th className="px-5 py-3 font-medium">{t('stock')}</th>
                <th className="px-5 py-3 font-medium">{t('published')}</th>
                <th className="px-5 py-3 font-medium">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-14 text-center text-ink/50">{t('loading')}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-14 text-center text-ink/50">{t('noProducts')}</td></tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="border-t border-ink/5 align-middle">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 flex-shrink-0 overflow-hidden bg-sand">
                          {p.images?.[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : null}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{lang === 'fa' ? (p.name_fa || p.name_en) : p.name_en}</p>
                          <p className="text-xs text-ink/45">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink/65">{lang === 'fa' ? p.category?.name_fa : p.category?.name_en || '—'}</td>
                    <td className="px-5 py-4 text-ink/75">{formatPrice(p.price, settings.currency)}</td>
                    <td className="px-5 py-4">
                      <span className={p.stock <= 0 ? 'text-amber-700' : 'text-ink/70'}>{p.stock}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${p.published ? 'bg-emerald-50 text-emerald-700' : 'bg-ink/5 text-ink/50'}`}>
                        {p.published ? (lang === 'fa' ? 'منتشر' : 'Live') : (lang === 'fa' ? 'پنهان' : 'Hidden')}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/products/${p.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => onDelete(p)}
                          disabled={busy === p.id}
                          className="inline-flex h-9 w-9 items-center justify-center border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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
