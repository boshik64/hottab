import { useEffect, useMemo, useRef, useState } from 'react'
import { ScreenShell } from '@/components/ScreenShell'
import { CHAR, HAIR_SPOTS, type HairSpotId } from '@/lib/game-data'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/utils'

type Props = {
  onComplete: () => void
  onHome: () => void
}

const ACTIVE_MS = 1700
const GAP_MS = 280
const NEED = 3

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function HairHuntScreen({ onComplete, onHome }: Props) {
  const [caught, setCaught] = useState(0)
  const [activeId, setActiveId] = useState<HairSpotId | null>(null)
  const [fx, setFx] = useState<{ id: HairSpotId; kind: 'catch' | 'miss' } | null>(null)
  const [done, setDone] = useState(false)
  const orderRef = useRef<HairSpotId[]>([])
  const cursorRef = useRef(0)
  const caughtRef = useRef(0)
  const caughtIdsRef = useRef<Set<HairSpotId>>(new Set())
  const timerRef = useRef<number | null>(null)
  const activeRef = useRef<HairSpotId | null>(null)

  const orbs = useMemo(() => Array.from({ length: NEED }, (_, i) => i < caught), [caught])

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function nextSpot() {
    clearTimer()
    if (caughtRef.current >= NEED) return
    if (cursorRef.current >= orderRef.current.length) {
      orderRef.current = shuffle(HAIR_SPOTS.map((s) => s.id))
      cursorRef.current = 0
    }
    let id = orderRef.current[cursorRef.current++]!
    const taken = caughtIdsRef.current
    const free = HAIR_SPOTS.map((s) => s.id).filter((x) => !taken.has(x) && x !== id)
    if (taken.has(id) && free.length) {
      id = free[Math.floor(Math.random() * free.length)]!
    }
    activeRef.current = id
    setActiveId(id)

    timerRef.current = window.setTimeout(() => {
      if (activeRef.current !== id) return
      track({ event: 'hair_miss' })
      setFx({ id, kind: 'miss' })
      activeRef.current = null
      setActiveId(null)
      timerRef.current = window.setTimeout(() => {
        setFx(null)
        nextSpot()
      }, GAP_MS)
    }, ACTIVE_MS)
  }

  useEffect(() => {
    track({ event: 'hair_hunt_view' })
    orderRef.current = shuffle(HAIR_SPOTS.map((s) => s.id))
    cursorRef.current = 0
    const t = window.setTimeout(() => nextSpot(), 400)
    return () => {
      window.clearTimeout(t)
      clearTimer()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleCatch(id: HairSpotId) {
    if (done || activeRef.current !== id) return
    clearTimer()
    activeRef.current = null
    setActiveId(null)
    track({ event: 'hair_catch' })
    setFx({ id, kind: 'catch' })
    caughtIdsRef.current = new Set(caughtIdsRef.current).add(id)
    const next = caughtRef.current + 1
    caughtRef.current = next
    setCaught(next)

    if (next >= NEED) {
      setDone(true)
      track({ event: 'hairs_collected' })
      window.setTimeout(() => {
        setFx(null)
        onComplete()
      }, 520)
      return
    }

    timerRef.current = window.setTimeout(() => {
      setFx(null)
      nextSpot()
    }, GAP_MS)
  }

  const fxSpot = fx ? HAIR_SPOTS.find((s) => s.id === fx.id) : null

  return (
    <ScreenShell
      className="screen-beard"
      onHome={onHome}
      title="Поймай волшебные волосы"
      subtitle="Жми на пульсирующую зону — нужно 3"
      aside={
        <div className="progress-dots" aria-label={`Поймано ${caught} из ${NEED}`}>
          {orbs.map((on, i) => (
            <span key={i} className={cn('progress-dot', on && 'is-on')} />
          ))}
          <span className="ml-1 text-sm font-semibold text-[color:var(--color-gold)]">
            {caught}/{NEED}
          </span>
        </div>
      }
      hero={
        <div className="beard-stage">
          <img src={CHAR.beard} alt="Борода Хоттабыча" draggable={false} />

          {HAIR_SPOTS.map((spot) => {
            const isActive = activeId === spot.id
            return (
              <button
                key={spot.id}
                type="button"
                className={cn(
                  'hair-pulse',
                  spot.tone === 'teal' ? 'is-teal' : 'is-gold',
                  isActive && 'is-active',
                )}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                onClick={() => handleCatch(spot.id)}
                aria-label="Поймать волос"
                tabIndex={isActive ? 0 : -1}
                disabled={!isActive}
              />
            )
          })}

          {fx && fxSpot && (
            <div
              className={cn('catch-fx', fx.kind === 'miss' && 'is-miss')}
              style={{ left: `${fxSpot.x}%`, top: `${fxSpot.y}%` }}
            />
          )}
        </div>
      }
    />
  )
}
