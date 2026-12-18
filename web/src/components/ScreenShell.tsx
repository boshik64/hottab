import type { ReactNode } from 'react'
import { BrandBar } from '@/components/BrandBar'
import { cn } from '@/lib/utils'

type Props = {
  onHome: () => void
  title?: string
  subtitle?: string
  aside?: ReactNode
  hero?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  className?: string
}

/** Единый каркас шагов — одинаковые отступы, шапка и слот героя. */
export function ScreenShell({
  onHome,
  title,
  subtitle,
  aside,
  hero,
  children,
  footer,
  className,
}: Props) {
  // На beard/magic всегда держим слот футера — иначе герой прыгает по высоте
  const reserveFooter = Boolean(footer) || Boolean(className?.includes('screen-beard'))

  return (
    <section className={cn('screen', className)}>
      <BrandBar onHome={onHome} />
      {(title || subtitle || aside) && (
        <div className="screen-head animate-float-in">
          {title && <h2 className="font-display screen-title">{title}</h2>}
          {subtitle && <p className="screen-subtitle">{subtitle}</p>}
          {aside}
        </div>
      )}
      {hero && <div className="screen-hero animate-float-in">{hero}</div>}
      {children && <div className="screen-body animate-float-in">{children}</div>}
      {reserveFooter && (
        <div className="screen-footer animate-float-in">{footer}</div>
      )}
    </section>
  )
}
