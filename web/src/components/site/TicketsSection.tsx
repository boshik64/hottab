import { FILM } from '@/lib/film-data'
import { track } from '@/lib/analytics'

export function TicketsSection() {
  function handleTickets() {
    track({ event: 'ticket_cta_click' })
  }

  return (
    <section id="tickets" className="site-section tickets-section">
      <div className="site-section-inner tickets-inner">
        <header className="site-section-head">
          <h2 className="site-section-title">Билеты</h2>
          <p className="site-section-lead">
            «{FILM.title}» в кинотеатрах КАРО с {FILM.premiere}. Возраст {FILM.age}.
          </p>
        </header>
        <a
          className="btn-primary-gold tickets-cta"
          href={FILM.ticketUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleTickets}
        >
          Купить билет в КАРО
        </a>
      </div>
    </section>
  )
}
