import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { fetchProducts } from '../lib/api'
import { ProductCard } from '../components/ProductCard'
import { PageBanner } from '../components/PageBanner'
import type { Product } from '../lib/types'
import { cn } from '../lib/utils'

export function ShopPage() {
  const { t, lang } = useI18n()
  const { categories } = useSettings()
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [mobileFilters, setMobileFilters] = useState(false)

  const category = params.get('category') || 'all'
  const q = params.get('q') || ''
  const min = params.get('min') || ''
  const max = params.get('max') || ''
  const sort = (params.get('sort') as any) || 'newest'
  const isNew = params.get('new') === '1'

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'all' && value !== '0') next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  useEffect(() => {
    let alive = true
    setLoading(true)
    fetchProducts({
      categorySlug: category,
      search: q || undefined,
      minPrice: min ? Number(min) : undefined,
      maxPrice: max ? Number(max) : undefined,
      sort,
      newOnly: isNew,
    })
      .then((data) => { if (alive) setProducts(data) })
      .catch(console.error)
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [category, q, min, max, sort, isNew])

  const allCats = [{ id: 'all', name_en: 'All', name_fa: 'همه', slug: 'all', sort_order: -1 }, ...categories]

  const Filters = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{t('categories')}</h3>
        <ul className="mt-4 space-y-2">
          {allCats.map((c) => {
            const active = category === c.slug
            return (
              <li key={c.id}>
                <button
                  onClick={() => { setParam('category', c.slug); setParam('new', '0'); }}
                  className={cn('text-sm transition hover:text-ink', active ? 'font-medium text-ink' : 'text-ink/60')}
                >
                  {lang === 'fa' ? c.name_fa : c.name_en}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="border-t border-ink/10 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{t('price')}</h3>
        <div className="mt-4 flex items-center gap-3">
          <input
            type="number"
            placeholder={t('minPrice')}
            value={min}
            onChange={(e) => setParam('min', e.target.value)}
            className="input-field"
            min={0}
          />
          <span className="text-ink/30">-</span>
          <input
            type="number"
            placeholder={t('maxPrice')}
            value={max}
            onChange={(e) => setParam('max', e.target.value)}
            className="input-field"
            min={0}
          />
        </div>
      </div>

      <div className="border-t border-ink/10 pt-6">
        <label className="flex items-center gap-3 text-sm text-ink/75">
          <input
            type="checkbox"
            checked={isNew}
            onChange={(e) => setParam('new', e.target.checked ? '1' : '0')}
            className="h-4 w-4 accent-[#C9A29A]"
          />
          {t('newArrivals')}
        </label>
      </div>

      <button
        onClick={() => setParams({})}
        className="text-xs uppercase tracking-[0.16em] text-ink/50 underline underline-offset-4 hover:text-ink"
      >
        {lang === 'fa' ? 'پاک کردن فیلترها' : 'Clear filters'}
      </button>
    </div>
  )

  return (
    <div>
      <PageBanner
        title={t('shop')}
        subtitle={lang === 'fa' ? 'مجموعه کامل لباس‌های زنانه ما را ببینید.' : 'Browse our full collection of elegant women\'s clothing.'}
        image="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop"
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* toolbar */}
        <div className="mb-8 flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilters(true)}
              className="inline-flex items-center gap-2 border border-ink/15 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> {t('filter')}
            </button>
            <p className="text-sm text-ink/55">
              {loading ? t('loading') : `${products.length} ${lang === 'fa' ? 'محصول' : 'products'}`}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              placeholder={t('searchProducts')}
              value={q}
              onChange={(e) => setParam('q', e.target.value)}
              className="input-field sm:w-64"
            />
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="input-field sm:w-48"
            >
              <option value="newest">{t('newest')}</option>
              <option value="price-asc">{t('priceLow')}</option>
              <option value="price-desc">{t('priceHigh')}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <Filters />
            </div>
          </aside>

          {/* products */}
          <div>
            {loading ? (
              <div className="py-24 text-center text-sm text-ink/50">{t('loading')}</div>
            ) : products.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-serif text-2xl text-ink">{t('noProducts')}</p>
                <p className="mt-3 text-sm text-ink/55">{lang === 'fa' ? 'فیلترها را تغییر دهید.' : 'Try adjusting your filters.'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* mobile filters drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileFilters(false)} />
          <div className={`absolute top-0 bottom-0 ${lang === 'fa' ? 'right-0' : 'left-0'} w-[85%] max-w-sm overflow-y-auto bg-cream p-6 shadow-lift`}>
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ink">{t('filter')}</h3>
              <button onClick={() => setMobileFilters(false)} className="p-2 text-ink/60 hover:text-ink"><X className="h-5 w-5" /></button>
            </div>
            <Filters />
          </div>
        </div>
      )}
    </div>
  )
}
