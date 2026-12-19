import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { cn } from '../lib/utils'

export function SectionHeading({
  kicker,
  title,
  action,
  center,
  light,
}: {
  kicker?: string
  title: string
  action?: { label: string; to: string }
  center?: boolean
  light?: boolean
}) {
  const { dir } = useI18n()
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight
  return (
    <div className={cn('mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', center && 'sm:flex-col sm:items-center sm:text-center')}>
      <div>
        {kicker && (
          <p className={cn('mb-3 text-[11px] font-semibold uppercase tracking-[0.28em]', light ? 'text-white/70' : 'text-rose')}>
            {kicker}
          </p>
        )}
        <h2 className={cn('font-serif text-3xl tracking-tight sm:text-4xl', light ? 'text-white' : 'text-ink')}>{title}</h2>
      </div>
      {action && (
        <Link
          to={action.to}
          className={cn(
            'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
            light ? 'text-white/85 hover:text-white' : 'text-ink/70 hover:text-ink'
          )}
        >
          <span>{action.label}</span>
          <Arrow className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}
