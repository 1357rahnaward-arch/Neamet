import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Truck, Sparkles, Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n, pickLang } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { ProductCard } from '../components/ProductCard'
import { SectionHeading } from '../components/SectionHeading'
import { fetchProducts } from '../lib/api'
import type { Product } from '../lib/types'

export function HomePage() {
  const { t, lang, dir } = useI18n()
  const { settings, categories } = useSettings()
  const [featured, setFeatured] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [f, n] = await Promise.all([
          fetchProducts({ featuredOnly: true, limit: 4 }),
          fetchProducts({ newOnly: true, limit: 4 }),
        ])
        if (alive) { setFeatured(f); setNewArrivals(n) }
      } catch (e) {
        console.error(e)
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [])

  const hero = settings.hero_image || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1600&auto=format&fit=crop'
  const name = lang === 'fa' ? settings.shop_name_fa : settings.shop_name_en

  // pick a few display categories (exclude new-arrivals virtual)
  const displayCats = categories.filter(c => c.slug !== 'new-arrivals').slice(0, 4)
  const catImages: Record<string, string> = {
    dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=900&auto=format&fit=crop',
    shirts: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?q=80&w=900&auto=format&fit=crop',
    trousers: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=900&auto=format&fit=crop',
    skirts: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=900&auto=format&fit=crop',
    hijabs: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop',
    jackets: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?q=80&w=900&auto=format&fit=crop',
    accessories: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=900&auto=format&fit=crop',
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[78vh] overflow-hidden bg-sand">
        <div className="absolute inset-0 grid lg:grid-cols-2">
          <div className="relative hidden bg-[#EDE4DA] lg:block">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#F7F2EC,_#E8DDD1)]" />
            <div className="absolute bottom-10 left-10 h-40 w-40 rounded-full border border-rose/30" />
            <div className="absolute right-16 top-16 h-24 w-24 rounded-full bg-rose/10" />
          </div>
          <div className="relative min-h-[50vh] lg:min-h-full">
            <img src={hero} alt="Fashion" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-ink/10 lg:bg-transparent" />
          </div>
        </div>

        <div className="relative mx-auto grid min-h-[78vh] max-w-7xl items-center px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="max-w-xl py-16 lg:py-24">
            <p className="fade-up mb-5 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-rose">
              <span className="inline-block h-px w-8 bg-rose" />
              {t('heroKicker')}
            </p>
            <h1 className="fade-up fade-up-delay-1 font-serif text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              {lang === 'fa' ? (
                <>ظرافت، <span className="italic text-rose">ساخته شده</span> برای شما.</>
              ) : (
                <>Elegance, <span className="italic text-rose">made</span> for you.</>
              )}
            </h1>
            <p className="fade-up fade-up-delay-2 mt-7 max-w-md text-base leading-8 text-ink/72 sm:text-lg">
              {lang === 'fa' ? settings.tagline_fa || t('heroSub') : settings.description_en || t('heroSub')}
            </p>
            <div className="fade-up fade-up-delay-3 mt-10 flex flex-wrap items-center gap-4">
              <Link to="/shop" className="btn-primary">
                <span>{t('shopNow')}</span>
                <Arrow className="h-4 w-4" />
              </Link>
              <Link to="/about" className="btn-outline">
                {t('about')}
              </Link>
            </div>
            <div className="mt-14 flex items-center gap-8 text-xs uppercase tracking-[0.18em] text-ink/55">
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-rose" />{t('quality')}</span>
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-rose" />{t('modern')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-ink/10 px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8 rtl:md:divide-x-reverse">
          {[
            { icon: Sparkles, title: t('curated'), sub: lang === 'fa' ? 'هر قطعه با دقت انتخاب شده' : 'Hand-picked pieces for you' },
            { icon: Heart, title: t('modern'), sub: lang === 'fa' ? 'زیبا، باحیا و راحت' : 'Beautiful, modest & comfortable' },
            { icon: Truck, title: lang === 'fa' ? 'سفارش آسان' : 'Easy Ordering', sub: lang === 'fa' ? 'مستقیم از طریق واتساپ سفارش دهید' : 'Order directly via WhatsApp' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-4 px-2 py-6 md:justify-center md:px-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blush/40 text-rose">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">{f.title}</p>
                <p className="text-xs text-ink/55">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading kicker={t('discover')} title={t('popularCategories')} action={{ label: t('viewAll'), to: '/shop' }} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {displayCats.map((c) => {
            const img = catImages[c.slug] || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=900&auto=format&fit=crop'
            const label = lang === 'fa' ? c.name_fa : c.name_en
            return (
              <Link key={c.id} to={`/shop?category=${c.slug}`} className="group relative aspect-[3/4] overflow-hidden bg-sand">
                <img src={img} alt={label} className="img-zoom h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-serif text-2xl text-white">{label}</p>
                  <span className="mt-2 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                    {t('shopNow')} <Arrow className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading kicker={t('newArrivals')} title={lang === 'fa' ? 'تازه‌ترین سبک‌ها' : 'Fresh new styles'} action={{ label: t('viewAll'), to: '/shop?new=1' }} />
          {loading ? (
            <div className="py-16 text-center text-sm text-ink/50">{t('loading')}</div>
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {(newArrivals.length ? newArrivals : featured).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED BANNER */}
      <section className="relative overflow-hidden bg-ink py-24 text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url(${hero})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-blush">{t('specialOffer')}</p>
            <h2 className="font-serif text-4xl leading-tight sm:text-5xl">{lang === 'fa' ? 'زیبایی در هر جزئیات' : 'Beauty in every detail.'}</h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-white/75">{t('specialOfferText')}</p>
            <Link to="/shop" className="btn-rose mt-10">
              {t('exploreCollection')} <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading kicker={t('featured')} title={t('featuredPick')} action={{ label: t('viewAll'), to: '/shop' }} />
        {loading ? (
          <div className="py-16 text-center text-sm text-ink/50">{t('loading')}</div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* ABOUT TEASER */}
      <section className="border-t border-ink/10 bg-sand/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden bg-sand">
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1200&auto=format&fit=crop" alt="Boutique" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -bottom-6 -right-4 hidden bg-white p-6 shadow-soft sm:block sm:-right-6 sm:p-8">
              <p className="font-serif text-3xl text-ink">{name}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-rose">{lang === 'fa' ? 'بوتیک زنانه' : "Women's Boutique"}</p>
            </div>
          </div>
          <div className="lg:pl-10 rtl:lg:pl-0 rtl:lg:pr-10">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-rose">{t('about')}</p>
            <h2 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
              {lang === 'fa' ? 'برای بانوی مطمئن و زیبا' : 'For the confident, beautiful woman.'}
            </h2>
            <p className="mt-6 text-base leading-8 text-ink/70">{t('aboutText')}</p>
            <Link to="/about" className="btn-outline mt-10">
              {t('about')} <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
