import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { DownloadIcon, RefreshCwIcon, Share2Icon, TicketIcon } from 'lucide-react'
import { toast } from 'sonner'
import { BrandBar } from '@/components/BrandBar'
import { track } from '@/lib/analytics'
import {
  AGE_RATING,
  CHAR,
  DISTRIBUTOR,
  TICKET_URL,
  type ItemId,
  type Prediction,
} from '@/lib/game-data'

type Props = {
  prediction: Prediction
  itemId: ItemId
  onReplay: () => void
  onHome: () => void
}

const EXPORT_WIDTH = 720

function CardBody({
  prediction,
  logos,
}: {
  prediction: Prediction
  logos: boolean
}) {
  return (
    <>
      {logos && (
        <div className="share-card-top">
          <img src="/assets/ui/logo-film.png?v=6" alt="Хоттабыч" className="logo-film" />
          <img src="/assets/ui/logo-karo.svg?v=5" alt="КАРО" className="logo-karo" />
        </div>
      )}

      <div className="share-card-hero">
        <img src={CHAR.wink} alt="" />
      </div>

      <div className="share-card-copy">
        <p className="share-card-kicker">Предсказание на 2027</p>
        <h2>{prediction.title}</h2>
        <p className="share-card-text">{prediction.text}</p>
        <p className="share-card-meta">
          {AGE_RATING} · {DISTRIBUTOR}
        </p>
      </div>
    </>
  )
}

async function waitForImages(root: HTMLElement) {
  const imgs = [...root.querySelectorAll('img')]
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve()
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true })
        img.addEventListener('error', () => resolve(), { once: true })
      })
    }),
  )
}

export function ResultScreen({ prediction, itemId, onReplay, onHome }: Props) {
  const exportRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)

  async function renderCard() {
    const node = exportRef.current
    if (!node) return null
    await waitForImages(node)
    const height = Math.ceil(node.scrollHeight)
    return toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#151c33',
      width: EXPORT_WIDTH,
      height,
      style: {
        position: 'static',
        left: '0',
        top: '0',
        right: 'auto',
        bottom: 'auto',
        transform: 'none',
        width: `${EXPORT_WIDTH}px`,
        height: `${height}px`,
        margin: '0',
      },
    })
  }

  async function handleDownload() {
    try {
      setBusy(true)
      const dataUrl = await renderCard()
      if (!dataUrl) return
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `hottabych-${prediction.id}.png`
      a.click()
      track({ event: 'card_download', prediction_id: prediction.id, item_id: itemId })
      toast.success('Карточка сохранена')
    } catch {
      toast.error('Не удалось сохранить карточку')
    } finally {
      setBusy(false)
    }
  }

  async function copyToClipboard(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      const ta = document.createElement('textarea')
      ta.value = value
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    }
  }

  async function handleShare() {
    track({ event: 'share_click', prediction_id: prediction.id, item_id: itemId })
    const shareUrl = `${window.location.origin}/r/${prediction.id}`
    const message = `Хоттабыч предсказал мне: ${prediction.title}. А тебе что скажет джинн?\n${shareUrl}`

    try {
      if (navigator.share) {
        await navigator.share({ text: message })
        return
      }
      throw new Error('share_unsupported')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      const ok = await copyToClipboard(message)
      if (ok) {
        toast.success('Текст и ссылка скопированы', {
          description: 'Вставьте в сообщение — картинка подтянется в превью',
        })
      } else {
        toast.message('Скопируйте ссылку вручную', { description: shareUrl })
      }
    }
  }

  function handleTickets() {
    track({ event: 'ticket_cta_click', prediction_id: prediction.id, item_id: itemId })
    window.open(TICKET_URL, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="screen screen-result">
      <BrandBar onHome={onHome} />

      {/* На экране: логотипы только на мобилке (карточка перекрывает хедер) */}
      <div className="share-card share-card-view animate-float-in">
        <CardBody prediction={prediction} logos />
      </div>

      {/* Offscreen: всегда с логотипами, фикс. ширина — для скачивания без обрезки */}
      <div
        ref={exportRef}
        className="share-card share-card-export"
        aria-hidden
      >
        <CardBody prediction={prediction} logos />
      </div>

      <div className="action-row animate-float-in">
        <button type="button" className="btn-primary action-row-main" onClick={handleTickets}>
          <TicketIcon className="size-4 shrink-0" />
          <span>Купить билет</span>
        </button>
        <div className="action-row-secondary">
          <button
            type="button"
            className="btn-ghost"
            disabled={busy}
            onClick={() => void handleShare()}
          >
            <Share2Icon className="size-4 shrink-0" />
            <span>Поделиться</span>
          </button>
          <button
            type="button"
            className="btn-ghost"
            disabled={busy}
            onClick={() => void handleDownload()}
          >
            <DownloadIcon className="size-4 shrink-0" />
            <span>Скачать</span>
          </button>
          <button type="button" className="btn-ghost" onClick={onReplay}>
            <RefreshCwIcon className="size-4 shrink-0" />
            <span>Ещё раз</span>
          </button>
        </div>
      </div>
    </section>
  )
}
