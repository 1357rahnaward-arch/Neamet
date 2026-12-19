import { useI18n } from '../lib/i18n'

export function PageBanner({ title, subtitle, image }: { title: string; subtitle?: string; image?: string }) {
  return (
    <div className="relative overflow-hidden bg-sand">
      {image && (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className={`absolute inset-0 ${image ? 'bg-ink/45' : 'bg-gradient-to-br from-sand to-blush/40'}`} />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <p className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] ${image ? 'text-white/75' : 'text-rose'}`}>Neamet</p>
        <h1 className={`font-serif text-4xl tracking-tight sm:text-5xl ${image ? 'text-white' : 'text-ink'}`}>{title}</h1>
        {subtitle && <p className={`mt-4 max-w-2xl text-base leading-7 ${image ? 'text-white/85' : 'text-ink/70'}`}>{subtitle}</p>}
      </div>
    </div>
  )
}
