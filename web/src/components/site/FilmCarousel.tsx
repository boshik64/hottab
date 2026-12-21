import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { FILM_FRAMES, shuffleFrames, type FilmFrame } from '@/lib/film-data'

const AUTOPLAY_MS = 4200
const SLIDE_MS = 700
const DRAG_THRESHOLD = 8

type Props = {
  paused?: boolean
  onOpen: (frames: FilmFrame[], index: number) => void
}

export function FilmCarousel({ paused = false, onOpen }: Props) {
  const frames = useMemo(() => shuffleFrames(FILM_FRAMES), [])
  const cloneCount = Math.min(3, frames.length)
  const slides = useMemo(
    () => [...frames, ...frames.slice(0, cloneCount)],
    [cloneCount, frames],
  )
  const viewportRef = useRef<HTMLDivElement>(null)
  const suppressClick = useRef(false)
  const drag = useRef({
    pointerId: -1,
    startX: 0,
    startY: 0,
    dx: 0,
    active: false,
    locked: false,
  })
  const [offset, setOffset] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [dragging, setDragging] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [hidden, setHidden] = useState(false)
  const reduceMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    if (paused || hovering || dragging || hidden || reduceMotion.current || frames.length < 2) {
      return
    }
    const id = window.setInterval(() => {
      setAnimate(true)
      setOffset((value) => value + 1)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [dragging, frames.length, hidden, hovering, paused])

  useEffect(() => {
    if (offset !== frames.length) return
    const id = window.setTimeout(() => {
      setAnimate(false)
      setOffset(0)
    }, SLIDE_MS)
    return () => window.clearTimeout(id)
  }, [frames.length, offset])

  useEffect(() => {
    if (animate) return
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setAnimate(true))
    })
    return () => window.cancelAnimationFrame(id)
  }, [animate])

  const activeIndex = ((offset % frames.length) + frames.length) % frames.length

  function slideStep() {
    const viewport = viewportRef.current
    const slide = viewport?.querySelector<HTMLElement>('.film-carousel-slide')
    const track = viewport?.querySelector<HTMLElement>('.film-carousel-track')
    if (!slide || !track) return 1
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0
    return slide.getBoundingClientRect().width + gap
  }

  function goTo(next: number) {
    setAnimate(true)
    setDragX(0)
    setOffset(Math.max(0, Math.min(frames.length, next)))
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    suppressClick.current = false
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      active: true,
      locked: false,
    }
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.active || state.pointerId !== e.pointerId) return
    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY
    if (!state.locked) {
      if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false
        return
      }
      state.locked = true
      setDragging(true)
      setAnimate(false)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* capture is optional when the pointer is already tracked */
      }
    }
    state.dx = dx
    setDragX(dx)
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.active || state.pointerId !== e.pointerId) return
    const dx = state.dx
    const wasDrag = state.locked
    state.active = false
    state.locked = false
    setDragging(false)
    setDragX(0)
    setAnimate(true)
    if (!wasDrag) return
    suppressClick.current = true
    const step = slideStep()
    const shift = Math.round(-dx / step) || (Math.abs(dx) > step * 0.18 ? (dx < 0 ? 1 : -1) : 0)
    if (shift === 0) return
    setOffset((value) => {
      const next = value + shift
      if (next < 0) return frames.length - 1
      if (next > frames.length) return frames.length
      return next
    })
  }

  return (
    <div
      className={`film-carousel${dragging ? ' is-dragging' : ''}`}
      role="region"
      aria-roledescription="карусель"
      aria-label="Кадры из фильма"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovering(false)
      }}
    >
      <div
        ref={viewportRef}
        className="film-carousel-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className={`film-carousel-track${animate && !dragging ? '' : ' is-instant'}`}
          style={{
            ['--offset' as string]: String(offset),
            ['--drag' as string]: `${dragX}px`,
          }}
        >
          {slides.map((frame, i) => {
            const realIndex = i % frames.length
            const eager = i < 3
            return (
              <button
                key={`${frame.id}-${i}`}
                type="button"
                className={`film-carousel-slide${realIndex === activeIndex ? ' is-active' : ''}`}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false
                    return
                  }
                  onOpen(frames, realIndex)
                }}
                aria-label={`Открыть кадр: ${frame.alt}`}
              >
                <img
                  src={frame.thumb}
                  alt=""
                  width={720}
                  height={301}
                  decoding="async"
                  loading={eager ? 'eager' : 'lazy'}
                  fetchPriority={eager ? 'high' : 'low'}
                  draggable={false}
                />
              </button>
            )
          })}
        </div>
      </div>
      <div className="film-carousel-dots">
        {frames.map((frame, i) => (
          <button
            key={frame.id}
            type="button"
            className={`film-carousel-dot${i === activeIndex ? ' is-on' : ''}`}
            aria-label={`Кадр ${i + 1}`}
            aria-current={i === activeIndex ? 'true' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  )
}
