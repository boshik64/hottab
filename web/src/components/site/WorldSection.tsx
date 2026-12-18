import { FILM, STILLS } from '@/lib/film-data'

export function WorldSection() {
  return (
    <section id="world" className="site-section world-section">
      <div className="site-section-inner">
        <header className="site-section-head">
          <h2 className="site-section-title">Мир</h2>
          <p className="site-section-lead">
            Семейная сказка, где новогодняя Москва встречается с пустыней Сахара.
          </p>
        </header>

        <div className="world-grid">
          <article className="world-synopsis">
            <h3 className="world-block-title">О фильме</h3>
            <p>{FILM.synopsis}</p>
            <dl className="world-facts">
              <div>
                <dt>Режиссёр</dt>
                <dd>{FILM.director}</dd>
              </div>
              <div>
                <dt>Сценарий</dt>
                <dd>{FILM.writers.join(', ')}</dd>
              </div>
              <div>
                <dt>Жанр</dt>
                <dd>{FILM.genres.join(', ')}</dd>
              </div>
              <div>
                <dt>Премьера</dt>
                <dd>
                  {FILM.premiere} · {FILM.age}
                </dd>
              </div>
              <div>
                <dt>Производство</dt>
                <dd>{FILM.studios.join(' / ')}</dd>
              </div>
              <div>
                <dt>Прокат</dt>
                <dd>{FILM.distributor}</dd>
              </div>
            </dl>
            <a
              className="world-kp-link"
              href={FILM.kinopoiskUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Страница на Кинопоиске
            </a>
          </article>

          <div className="world-lore">
            {FILM.lore.map((item) => (
              <article key={item.title} className="world-lore-card">
                <h3 className="world-block-title">{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>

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
