import { useEffect } from 'react'
import { TRAILER_EMBED } from '@/lib/film-data'

type Props = {
  open: boolean
  onClose: () => void
}

export function TrailerModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="trailer-modal" role="dialog" aria-modal="true" aria-label="Трейлер">
      <button type="button" className="trailer-modal-backdrop" aria-label="Закрыть" onClick={onClose} />
      <div className="trailer-modal-panel">
        <button type="button" className="trailer-modal-close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
        <div className="trailer-modal-frame">
          <iframe
            src={TRAILER_EMBED}
            title="Трейлер фильма Хоттабыч"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  )
}
