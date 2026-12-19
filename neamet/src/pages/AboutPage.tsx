import { useI18n } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { PageBanner } from '../components/PageBanner'
import { Heart, Gem, Feather } from 'lucide-react'

export function AboutPage() {
  const { t, lang } = useI18n()
  const { settings } = useSettings()
  const name = lang === 'fa' ? settings.shop_name_fa : settings.shop_name_en

  const values = [
    { icon: Gem, title: lang === 'fa' ? 'کیفیت' : 'Quality', text: lang === 'fa' ? 'ما پارچه‌ها و دوخت‌های باکیفیت را انتخاب می‌کنیم.' : 'We choose fabrics and finishes that feel as good as they look.' },
    { icon: Heart, title: lang === 'fa' ? 'زیبایی' : 'Beauty', text: lang === 'fa' ? 'هر قطعه برای برجسته کردن زیبایی طبیعی شما طراحی شده.' : 'Every piece is chosen to celebrate your natural elegance.' },
    { icon: Feather, title: lang === 'fa' ? 'راحتی' : 'Comfort', text: lang === 'fa' ? 'استایل بدون فدا کردن راحتی روزمره.' : 'Style without sacrificing everyday comfort and ease.' },
  ]

  return (
    <div>
      <PageBanner
        title={t('about')}
        subtitle={lang === 'fa' ? `درباره ${name}` : `About ${name}`}
        image="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1600&auto=format&fit=crop"
      />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-rose">{name}</p>
            <h2 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
              {lang === 'fa' ? 'داستان ما' : 'Our story'}
            </h2>
            <p className="mt-6 text-base leading-8 text-ink/72">{t('aboutText')}</p>
            <p className="mt-4 text-base leading-8 text-ink/72">
              {lang === 'fa'
                ? 'هدف ما این است که هر زن بتواند لباس‌هایی پیدا کند که هم شیک باشند و هم با ارزش‌های او هماهنگ. ما با عشق انتخاب می‌کنیم تا شما با اعتماد به نفس بدرخشید.'
                : 'Our goal is simple: to help every woman find clothing that feels elegant, modest, and true to her. We curate with love so you can dress with confidence every day.'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1537832816519-689ad163238b?q=80&w=900&auto=format&fit=crop" alt="Boutique" className="aspect-[3/4] w-full object-cover" />
            <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=900&auto=format&fit=crop" alt="Clothing" className="mt-10 aspect-[3/4] w-full object-cover" />
          </div>
        </div>

        <div className="mt-20 grid gap-8 border-t border-ink/10 pt-16 md:grid-cols-3">
          {values.map((v, i) => (
            <div key={i} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush/40 text-rose">
                <v.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-ink">{v.title}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-ink/65">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
