import { useCallback, useEffect, useState } from 'react'
import { CharactersSection } from '@/components/site/CharactersSection'
import { HeroSection } from '@/components/site/HeroSection'
import { SiteHeader } from '@/components/site/SiteHeader'
import { TicketsSection } from '@/components/site/TicketsSection'
import { StillLightbox } from '@/components/site/StillLightbox'
import { TrailerModal } from '@/components/site/TrailerModal'
import { WorldSection } from '@/components/site/WorldSection'
import { FILM, type FilmFrame } from '@/lib/film-data'

type Props = {
  onStart: () => void
}

export function MarketingSite({ onStart }: Props) {
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const [stillView, setStillView] = useState<{ frames: FilmFrame[]; index: number } | null>(
    null,
  )

  const openStill = useCallback((frames: FilmFrame[], index: number) => {
    setStillView({ frames, index })
  }, [])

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
      <div className={`site-header-wrap${activeId === 'home' ? ' is-over-hero' : ' is-solid'}`}>
        <SiteHeader activeId={activeId} onNavigate={scrollTo} />
      </div>
      <HeroSection onTrailer={() => setTrailerOpen(true)} onStart={onStart} />
      <WorldSection
        stillsPaused={Boolean(stillView) || trailerOpen}
        onOpenStill={openStill}
      />
      <CharactersSection />
      <TicketsSection />
      <footer className="site-footer">
        <p>
          {FILM.title} · {FILM.age} · {FILM.distributor}
        </p>
      </footer>
      <TrailerModal open={trailerOpen} onClose={() => setTrailerOpen(false)} />
      {stillView ? (
        <StillLightbox
          frames={stillView.frames}
          index={stillView.index}
          onClose={() => setStillView(null)}
          onIndex={(index) => setStillView((current) => (current ? { ...current, index } : current))}
        />
      ) : null}
    </div>
  )
}
