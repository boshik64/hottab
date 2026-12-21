import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { FilmFrame } from '@/lib/film-data'

type Props = {
  frames: FilmFrame[]
  index: number
  onClose: () => void
  onIndex: (index: number) => void
}

export function StillLightbox({ frames, index, onClose, onIndex }: Props) {
  const frame = frames[index]
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % frames.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + frames.length) % frames.length)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [frames.length, index, onClose, onIndex])

  useEffect(() => {
    const neighbors = [
      frames[index],
      frames[(index + 1) % frames.length],
      frames[(index - 1 + frames.length) % frames.length],
    ]
    for (const item of neighbors) {
      if (!item) continue
      const img = new Image()
      img.src = item.src
    }
  }, [frames, index])

  if (!frame) return null

  return (
    <div className="still-lightbox" role="dialog" aria-modal="true" aria-label={frame.alt}>
      <button type="button" className="still-lightbox-backdrop" aria-label="Закрыть" onClick={onClose} />
      <div className="still-lightbox-panel">
        <button
          ref={closeRef}
          type="button"
          className="still-lightbox-close"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <X size={22} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          className="still-lightbox-nav is-prev"
          onClick={() => onIndex((index - 1 + frames.length) % frames.length)}
          aria-label="Предыдущий кадр"
        >
          <ChevronLeft size={28} strokeWidth={1.6} />
        </button>
        <figure className="still-lightbox-figure">
          <img
            src={frame.src}
            alt={frame.alt}
            width={frame.width}
            height={frame.height}
            decoding="async"
          />
          <figcaption>
            {index + 1} / {frames.length}
          </figcaption>
        </figure>
        <button
          type="button"
          className="still-lightbox-nav is-next"
          onClick={() => onIndex((index + 1) % frames.length)}
          aria-label="Следующий кадр"
        >
          <ChevronRight size={28} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  )
}
