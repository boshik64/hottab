import { useEffect, useId, useState } from 'react'
import { NAV } from '@/lib/film-data'

type Props = {
  activeId?: string
  onNavigate: (id: string) => void
}

export function SiteHeader({ activeId = 'home', onNavigate }: Props) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function handleNav(id: string) {
    setOpen(false)
    onNavigate(id)
  }

  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <a
        href="https://karofilm.ru/"
        className="site-header-brand"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="КАРО"
      >
        <img src="/assets/ui/logo-karo.svg?v=5" alt="КАРО" className="site-logo-karo" />
      </a>

      <button
        type="button"
        className="site-burger"
        aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="site-burger-lines" aria-hidden />
      </button>

      <nav
        id={panelId}
        className={`site-nav${open ? ' is-open' : ''}`}
        aria-label="Разделы"
      >
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`site-nav-link${activeId === item.id ? ' is-active' : ''}`}
            onClick={() => handleNav(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {open ? (
        <button
          type="button"
          className="site-nav-scrim"
          aria-label="Закрыть меню"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </header>
  )
}
