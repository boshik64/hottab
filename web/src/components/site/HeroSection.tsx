import { FILM } from '@/lib/film-data'

type Props = {
  onTrailer: () => void
  onStart: () => void
}

export function HeroSection({ onTrailer, onStart }: Props) {
  return (
    <section id="home" className="hero-cinematic" aria-label="Главная">
      <div className="hero-cinematic-bg" aria-hidden>
        <img
          src="/assets/landing/bg-moscow-sahara.jpg"
          alt=""
          className="hero-cinematic-bg-img"
          decoding="async"
          fetchPriority="high"
        />
        <div className="hero-cinematic-veil" />
      </div>

      <div className="hero-cinematic-inner">
        <div className="hero-cinematic-copy animate-hero-in">
          <img
            src="/assets/landing/logo-film.webp"
            alt={FILM.title}
            className="hero-film-logo"
            width={1600}
            height={372}
            decoding="async"
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.src = '/assets/landing/logo-film.png'
            }}
          />
          <p className="hero-tagline">{FILM.tagline}</p>
          <p className="hero-meta">
            В кино {FILM.premiere} · {FILM.age}
          </p>
          <div className="hero-cta-stack">
            <button type="button" className="btn-outline-gold" onClick={onTrailer}>
              <span className="btn-play-icon" aria-hidden />
              Смотреть трейлер
            </button>
            <button type="button" className="btn-primary-gold" onClick={onStart}>
              Начать приключение
            </button>
          </div>
        </div>

        <div className="hero-cinematic-figure animate-hero-figure">
          <img
            src="/assets/landing/hero-hottabych.webp"
            alt="Хоттабыч"
            className="hero-hottab-img"
            width={941}
            height={1800}
            decoding="async"
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.src = '/assets/landing/hero-hottabych.png'
            }}
          />
          <div className="hero-magic-glow" aria-hidden />
        </div>
      </div>
    </section>
  )
}
