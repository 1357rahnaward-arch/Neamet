import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'
import { useI18n, pickLang } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { fetchProductBySlug, fetchProducts } from '../lib/api'
import { formatPrice, waLink } from '../lib/utils'
import { ProductCard } from '../components/ProductCard'
import type { Product } from '../lib/types'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, lang, dir } = useI18n()
  const { settings } = useSettings()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [related, setRelated] = useState<Product[]>([])
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let alive = true
    if (!slug) return
    setLoading(true)
    setActiveImg(0)
    setSize('')
    setColor('')
    setNotice('')
    fetchProductBySlug(slug)
      .then(async (p) => {
        if (!alive) return
        setProduct(p)
        if (p?.sizes?.length === 1) setSize(p.sizes[0])
        if (p?.colors?.length === 1) setColor(p.colors[0])
        if (p?.category?.slug) {
          const rel = await fetchProducts({ categorySlug: p.category.slug, limit: 4 })
          if (alive) setRelated(rel.filter(r => r.id !== p.id).slice(0, 4))
        }
      })
      .catch(console.error)
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [slug])

  const name = product ? pickLang(lang, 'name_en', 'name_fa', product) : ''
  const description = product ? pickLang(lang, 'description_en', 'description_fa', product) : ''
  const images = product?.images?.length ? product.images : ['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1200&auto=format&fit=crop']

  const handleOrder = () => {
    if (!product) return
    if (product.sizes?.length > 0 && !size) {
      setNotice(t('selectSize'))
      return
    }
    if (product.colors?.length > 0 && !color) {
      setNotice(t('selectColor'))
      return
    }
    setNotice('')
    const lines = [
      lang === 'fa' ? 'سلام، من می‌خواهم این محصول را سفارش دهم:' : 'Hello, I would like to order this product:',
      '',
      `${lang === 'fa' ? 'محصول' : 'Product'}: ${name}`,
      `${lang === 'fa' ? 'قیمت' : 'Price'}: ${formatPrice(product.price, settings.currency)}`,
      `${lang === 'fa' ? 'اندازه' : 'Size'}: ${size || '-'}`,
      `${lang === 'fa' ? 'رنگ' : 'Color'}: ${color || '-'}`,
      '',
      `${lang === 'fa' ? 'لینک' : 'Link'}: ${window.location.href}`,
    ]
    const url = waLink(settings.whatsapp_number || '+93700000000', lines.join('\n'))
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const prev = () => setActiveImg((i) => (i - 1 + images.length) % images.length)
  const next = () => setActiveImg((i) => (i + 1) % images.length)

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-ink/50 sm:px-6 lg:px-8">{t('loading')}</div>
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl text-ink">{lang === 'fa' ? 'محصول یافت نشد' : 'Product not found'}</h1>
        <Link to="/shop" className="btn-primary mt-8 inline-flex">{t('backToShop')}</Link>
      </div>
    )
  }

  const out = product.stock <= 0

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ink/55 hover:text-ink">
          {dir === 'rtl' ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {t('backToShop')}
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <div>
            <div className="relative aspect-[3/4] overflow-hidden bg-sand">
              <img src={images[activeImg]} alt={name} className="h-full w-full object-cover fade-in" />
              {images.length > 1 && (
                <>
                  <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 p-3 text-ink shadow-soft hover:bg-white" aria-label="Previous image">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 p-3 text-ink shadow-soft hover:bg-white" aria-label="Next image">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              {out && (
                <div className="absolute left-4 top-4 bg-ink px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">{t('outOfStock')}</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`aspect-square overflow-hidden border ${i === activeImg ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-rose">
              {(lang === 'fa' ? product.category?.name_fa : product.category?.name_en) || 'Neamet'}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight text-ink sm:text-5xl">{name}</h1>
            <p className="mt-5 text-2xl tracking-wide text-ink">{formatPrice(product.price, settings.currency)}</p>

            <div className="mt-6 h-px bg-ink/10" />

            <p className="mt-6 text-base leading-8 text-ink/72">{description}</p>

            {/* Size */}
            {product.sizes?.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">{t('size')}</span>
                  {size && <span className="text-xs text-ink/50">{size}</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => { setSize(s); setNotice('') }}
                      className={`min-w-[48px] border px-4 py-3 text-xs font-medium tracking-wide transition ${size === s ? 'border-ink bg-ink text-white' : 'border-ink/20 text-ink hover:border-ink'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color */}
            {product.colors?.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">{t('color')}</span>
                  {color && <span className="text-xs text-ink/50">{color}</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setColor(c); setNotice('') }}
                      className={`border px-4 py-3 text-xs font-medium tracking-wide transition ${color === c ? 'border-ink bg-ink text-white' : 'border-ink/20 text-ink hover:border-ink'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            <div className="mt-8 flex items-center gap-2 text-sm">
              <span className={`inline-block h-2 w-2 rounded-full ${out ? 'bg-red-400' : 'bg-emerald-500'}`} />
              <span className={out ? 'text-red-600' : 'text-ink/70'}>
                {out ? t('outOfStock') : `${t('inStock')} (${product.stock})`}
              </span>
            </div>

            {notice && <p className="mt-5 text-sm text-rose">{notice}</p>}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleOrder}
                className="btn-primary flex-1 bg-[#25A06A] hover:bg-[#1e8559] text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t('addToWhatsApp')}</span>
              </button>
            </div>

            <p className="mt-5 text-xs leading-6 text-ink/50">
              {lang === 'fa'
                ? 'با کلیک روی دکمه، پیام سفارش در واتساپ آماده می‌شود.'
                : 'Clicking the button will open WhatsApp with your order details ready to send.'}
            </p>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="border-t border-ink/10 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="mb-10 font-serif text-3xl text-ink">{t('youMayAlsoLike')}</h2>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
