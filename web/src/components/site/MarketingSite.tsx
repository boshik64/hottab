import { useCallback, useEffect, useState } from 'react'
import { CharactersSection } from '@/components/site/CharactersSection'
import { HeroSection } from '@/components/site/HeroSection'
import { SiteHeader } from '@/components/site/SiteHeader'
import { TicketsSection } from '@/components/site/TicketsSection'
import { TrailerModal } from '@/components/site/TrailerModal'
import { WorldSection } from '@/components/site/WorldSection'
import { FILM } from '@/lib/film-data'

type Props = {
  onStart: () => void
}

export function MarketingSite({ onStart }: Props) {
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveId(id)
    }
  }, [])

  useEffect(() => {
    const ids = ['home', 'world', 'characters', 'tickets']
    const observers: IntersectionObserver[] = []
    for (const id of ids) {
      const el = document.getElementById(id)
      if (!el) continue
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) setActiveId(id)
        },
        { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 },
      )
      obs.observe(el)
      observers.push(obs)
    }
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  return (
    <div className="marketing-site">
      <div className="site-header-wrap">
        <SiteHeader activeId={activeId} onNavigate={scrollTo} />
      </div>
      <HeroSection onTrailer={() => setTrailerOpen(true)} onStart={onStart} />
      <WorldSection />
      <CharactersSection />
      <TicketsSection />
      <footer className="site-footer">
        <p>
          {FILM.title} · {FILM.age} · {FILM.distributor}
        </p>
      </footer>
      <TrailerModal open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </div>
  )
}
