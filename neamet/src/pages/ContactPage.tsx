import { Phone, Mail, MapPin, MessageCircle, Instagram, Clock } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { PageBanner } from '../components/PageBanner'
import { waLink } from '../lib/utils'

export function ContactPage() {
  const { t, lang } = useI18n()
  const { settings } = useSettings()
  const address = lang === 'fa' ? settings.address_fa : settings.address_en
  const name = lang === 'fa' ? settings.shop_name_fa : settings.shop_name_en

  const waMsg = lang === 'fa'
    ? `سلام ${name}، من سوالی دارم.`
    : `Hello ${name}, I have a question.`

  return (
    <div>
      <PageBanner
        title={t('contact')}
        subtitle={t('contactIntro')}
        image="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1600&auto=format&fit=crop"
      />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-rose">{t('contact')}</p>
            <h2 className="font-serif text-4xl text-ink">{lang === 'fa' ? 'با ما در تماس شوید' : 'Get in touch'}</h2>
            <p className="mt-5 max-w-md text-base leading-8 text-ink/70">{t('contactIntro')}</p>

            <div className="mt-10 space-y-6">
              {settings.phone && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blush/40 text-rose"><Phone className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">{t('phone')}</p>
                    <a href={`tel:${settings.phone}`} className="mt-1 block text-base text-ink hover:text-rose" dir="ltr">{settings.phone}</a>
                  </div>
                </div>
              )}
              {settings.email && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blush/40 text-rose"><Mail className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">{t('email')}</p>
                    <a href={`mailto:${settings.email}`} className="mt-1 block text-base text-ink hover:text-rose break-all">{settings.email}</a>
                  </div>
                </div>
              )}
              {address && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blush/40 text-rose"><MapPin className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">{lang === 'fa' ? 'آدرس' : 'Address'}</p>
                    <p className="mt-1 text-base text-ink">{address}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blush/40 text-rose"><Clock className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">{lang === 'fa' ? 'ساعات پاسخگویی' : 'Response time'}</p>
                  <p className="mt-1 text-base text-ink">{lang === 'fa' ? 'هر روز، ۹ صبح تا ۸ شب' : 'Every day, 9:00 AM – 8:00 PM'}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href={waLink(settings.whatsapp_number || '+93700000000', waMsg)}
                target="_blank"
                rel="noreferrer"
                className="btn-primary bg-[#25A06A] hover:bg-[#1e8559]"
              >
                <MessageCircle className="h-4 w-4" />
                {t('messageOnWhatsApp')}
              </a>
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noreferrer" className="btn-outline">
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
              )}
            </div>
          </div>

          <div className="bg-sand/60 p-8 sm:p-10">
            <h3 className="font-serif text-2xl text-ink">{lang === 'fa' ? 'سفارش چگونه کار می‌کند؟' : 'How ordering works'}</h3>
            <ol className="mt-8 space-y-6">
              {[
                { n: '01', title: lang === 'fa' ? 'محصول را انتخاب کنید' : 'Choose your product', text: lang === 'fa' ? 'از فروشگاه لباس مورد نظر خود را پیدا کنید.' : 'Browse the shop and find the piece you love.' },
                { n: '02', title: lang === 'fa' ? 'اندازه و رنگ را انتخاب کنید' : 'Select size & color', text: lang === 'fa' ? 'گزینه‌های موجود را انتخاب کنید.' : 'Pick your preferred size and color on the product page.' },
                { n: '03', title: lang === 'fa' ? 'در واتساپ سفارش دهید' : 'Order on WhatsApp', text: lang === 'fa' ? 'دکمه واتساپ را بزنید و پیام آماده را ارسال کنید.' : 'Tap the WhatsApp button and send the ready-made message.' },
                { n: '04', title: lang === 'fa' ? 'تایید و تحویل' : 'Confirm & receive', text: lang === 'fa' ? 'ما سفارش شما را تایید و هماهنگی تحویل را انجام می‌دهیم.' : 'We confirm your order and arrange delivery with you.' },
              ].map((s) => (
                <li key={s.n} className="flex gap-5">
                  <span className="font-serif text-2xl text-rose/70">{s.n}</span>
                  <div>
                    <p className="font-medium text-ink">{s.title}</p>
                    <p className="mt-1 text-sm leading-7 text-ink/65">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  )
}
