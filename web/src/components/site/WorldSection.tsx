import { FilmCarousel } from '@/components/site/FilmCarousel'
import { FILM, type FilmFrame } from '@/lib/film-data'

type Props = {
  stillsPaused?: boolean
  onOpenStill: (frames: FilmFrame[], index: number) => void
}

export function WorldSection({ stillsPaused, onOpenStill }: Props) {
  return (
    <section id="world" className="site-section world-section">
      <div className="site-section-inner">
        <header className="site-section-head">
          <h2 className="site-section-title">Мир</h2>
          <p className="site-section-lead">{FILM.synopsis}</p>
        </header>

        <dl className="world-facts world-facts-compact">
          <div>
            <dt>Режиссёр</dt>
            <dd>{FILM.director}</dd>
          </div>
          <div>
            <dt>Премьера</dt>
            <dd>
              {FILM.premiere} · {FILM.age}
            </dd>
          </div>
          <div>
            <dt>Жанр</dt>
            <dd>{FILM.genres.join(', ')}</dd>
          </div>
          <div>
            <dt>Прокат</dt>
            <dd>{FILM.distributor}</dd>
          </div>
        </dl>

        <FilmCarousel paused={stillsPaused} onOpen={onOpenStill} />
      </div>
    </section>
  )
}
