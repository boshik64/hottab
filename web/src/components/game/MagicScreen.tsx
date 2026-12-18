import { useEffect, useRef, useState } from 'react'
import { ScreenShell } from '@/components/ScreenShell'
import { CHAR, MAGIC_ACTIVATE } from '@/lib/game-data'
import { track } from '@/lib/analytics'

type Props = {
  onDone: () => void
  onHome: () => void
}

type Phase = 'idle' | 'playing'

/** Постер → видео активации магии → переход к предсказанию */
export function MagicScreen({ onDone, onHome }: Props) {
  const [phase, setPhase] = useState<Phase>('idle')
  const videoRef = useRef<HTMLVideoElement>(null)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    track({ event: 'magic_screen_view' })
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return
    track({ event: 'magic_activate' })
    const video = videoRef.current
    if (!video) return

    const finish = () => onDoneRef.current()
    video.currentTime = 0
    const play = video.play()
    if (play && typeof play.catch === 'function') {
      play.catch(() => finish())
    }

    video.addEventListener('ended', finish)
    return () => video.removeEventListener('ended', finish)
  }, [phase])

  const casting = phase !== 'idle'

  return (
    <ScreenShell
      className="screen-beard"
      onHome={onHome}
      title={casting ? 'Хоттабыч читает заклинание' : 'Волосы собраны'}
      subtitle={
        casting
          ? 'Секунда — и предсказание откроется'
          : 'Нажми — и джинн откроет твоё предсказание'
      }
      hero={
        <div className="magic-stage">
          <video
            ref={videoRef}
            className="magic-video"
            poster={CHAR.success}
            playsInline
            muted
            preload="auto"
            aria-label="Хоттабыч активирует магию"
          >
            <source src={MAGIC_ACTIVATE.webm} type="video/webm" />
            <source src={MAGIC_ACTIVATE.mp4} type="video/mp4" />
          </video>
        </div>
      }
      footer={
        <div
          className="flex justify-center"
          aria-hidden={casting}
          style={{ visibility: casting ? 'hidden' : 'visible' }}
        >
          <button
            type="button"
            className="btn-primary min-w-[240px]"
            disabled={casting}
            tabIndex={casting ? -1 : 0}
            onClick={() => setPhase('playing')}
          >
            Активировать магию
          </button>
        </div>
      }
    />
  )
}
