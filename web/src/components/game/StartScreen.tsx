import { BrandBar } from '@/components/BrandBar'
import { CHAR } from '@/lib/game-data'

type Props = {
  onStart: () => void
  onHome: () => void
}

export function StartScreen({ onStart, onHome }: Props) {
  return (
    <section className="screen">
      <BrandBar onHome={onHome} />
      <div className="screen-start-grid">
        <div className="animate-float-in order-2 text-center md:order-1 md:text-left">
          <p className="mb-2 text-sm font-semibold tracking-[0.18em] text-[color:var(--color-teal)] uppercase">
            Новогоднее промо
          </p>
          <h1 className="font-display text-[clamp(2.2rem,6.5vw,4rem)] leading-[0.95] font-bold">
            Стань помощником
            <span className="block text-[color:var(--color-gold)]">Хоттабыча</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-[color:var(--color-muted)] md:mx-0 md:text-lg">
            Выбери волшебный предмет, поймай три волоса из бороды джинна и получи
            предсказание на 2027 год.
          </p>
          <div className="mt-7 flex justify-center md:justify-start">
            <button type="button" className="btn-primary min-w-[220px]" onClick={onStart}>
              Начать приключение
            </button>
          </div>
        </div>
        <div className="screen-start-hero animate-float-in order-1 md:order-2">
          <img
            src={CHAR.idle}
            alt="Хоттабыч"
            className="hero-img"
            decoding="async"
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  )
}
