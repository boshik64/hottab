import { useState } from 'react'
import { ScreenShell } from '@/components/ScreenShell'
import { CHAR, ITEMS, type ItemId } from '@/lib/game-data'
import { cn } from '@/lib/utils'

type Props = {
  onSelect: (id: ItemId) => void
  onHome: () => void
}

export function ChoiceScreen({ onSelect, onHome }: Props) {
  const [hovered, setHovered] = useState<ItemId | null>(null)
  const [picked, setPicked] = useState<ItemId | null>(null)

  function handlePick(id: ItemId) {
    if (picked) return
    setPicked(id)
    window.setTimeout(() => onSelect(id), 380)
  }

  return (
    <ScreenShell
      onHome={onHome}
      title="Выбери волшебный предмет"
      subtitle="Хоттабычу нужен помощник. Какой артефакт возьмёшь с собой?"
      hero={
        <img src={CHAR.invite} alt="" className="hero-img" decoding="async" />
      }
    >
      <div className="item-grid">
        {ITEMS.map((item) => {
          const active = hovered === item.id || picked === item.id
          const src =
            picked === item.id ? item.selected : active ? item.hover : item.idle
          return (
            <button
              key={item.id}
              type="button"
              className={cn(
                'item-card',
                active && 'is-active',
                picked === item.id && 'is-picked',
              )}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item.id)}
              onBlur={() => setHovered(null)}
              onClick={() => handlePick(item.id)}
            >
              <span className="item-visual">
                <img src={src} alt={item.title} decoding="async" />
              </span>
              <span className="item-title">{item.title}</span>
              <span className="item-hint">{item.hint}</span>
            </button>
          )
        })}
      </div>
    </ScreenShell>
  )
}
