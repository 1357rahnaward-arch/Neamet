import { Link } from 'react-router-dom'
import { useI18n, pickLang } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { formatPrice } from '../lib/utils'
import type { Product } from '../lib/types'

export function ProductCard({ product }: { product: Product }) {
  const { t, lang } = useI18n()
  const { settings } = useSettings()
  const name = pickLang(lang, 'name_en', 'name_fa', product)
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=900&auto=format&fit=crop'
  const out = product.stock <= 0

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative overflow-hidden bg-sand aspect-[3/4]">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="img-zoom h-full w-full object-cover"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.is_new && (
            <span className="bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
              {t('newArrivals').split(' ')[0]}
            </span>
          )}
          {out && (
            <span className="bg-ink/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
              {t('outOfStock')}
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-white/95 px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition duration-300 group-hover:translate-y-0">
          {t('viewDetails')}
        </div>
      </div>
      <div className="px-1 pt-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink/45">
          {(lang === 'fa' ? product.category?.name_fa : product.category?.name_en) || 'Neamet'}
        </p>
        <h3 className="mt-2 font-serif text-lg text-ink">{name}</h3>
        <p className="mt-2 text-sm tracking-wide text-ink/80">{formatPrice(product.price, settings.currency)}</p>
      </div>
    </Link>
  )
}
