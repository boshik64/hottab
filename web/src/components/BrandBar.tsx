import { AGE_RATING, DISTRIBUTOR } from '@/lib/game-data'

type Props = {
  onHome?: () => void
}

export function BrandBar({ onHome }: Props) {
  return (
    <header className="screen-brand">
      <button
        type="button"
        onClick={onHome}
        className="border-0 bg-transparent p-0"
        aria-label="На главную"
      >
        <img
          src="/assets/ui/logo-film.png?v=6"
          alt="Хоттабыч"
          className="logo-film"
        />
      </button>
      <div className="brand-karo">
        <a
          href="https://karofilm.ru/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="КАРО — открыть karofilm.ru"
        >
          <img
            src="/assets/ui/logo-karo.svg?v=5"
            alt="КАРО"
            className="logo-karo"
          />
        </a>
        <p className="brand-meta">
          {AGE_RATING} · {DISTRIBUTOR}
        </p>
      </div>
    </header>
  )
}
