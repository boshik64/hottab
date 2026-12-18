import { FILM, STILLS } from '@/lib/film-data'

export function WorldSection() {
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

        <div className="world-stills" aria-label="Кадры и постеры">
          {STILLS.map((still) => (
            <figure key={still.src} className="world-still">
              <img src={still.src} alt={still.alt} loading="lazy" decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
