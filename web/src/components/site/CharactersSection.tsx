import { CAST } from '@/lib/film-data'

export function CharactersSection() {
  return (
    <section id="characters" className="site-section characters-section">
      <div className="site-section-inner">
        <header className="site-section-head">
          <h2 className="site-section-title">Персонажи</h2>
          <p className="site-section-lead">Герои новой сказки — с официального постера.</p>
        </header>

        <ul className="cast-row">
          {CAST.map((person) => (
            <li key={person.id} className="cast-card">
              <div className="cast-visual">
                <img
                  src={person.image}
                  alt={person.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src = person.imageFallback
                  }}
                />
              </div>
              <div className="cast-meta">
                <p className="cast-role">{person.role}</p>
                <h3 className="cast-name">{person.name}</h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
