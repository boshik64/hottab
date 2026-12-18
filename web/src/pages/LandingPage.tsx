import { useEffect, useState } from 'react'
import { ChoiceScreen } from '@/components/game/ChoiceScreen'
import { HairHuntScreen } from '@/components/game/HairHuntScreen'
import { MagicScreen } from '@/components/game/MagicScreen'
import { ResultScreen } from '@/components/game/ResultScreen'
import { MarketingSite } from '@/components/site/MarketingSite'
import { track } from '@/lib/analytics'
import {
  CHAR,
  ITEMS,
  MAGIC_ACTIVATE,
  PREDICTIONS,
  pickPrediction,
  type ItemId,
  type Prediction,
  type PredictionId,
} from '@/lib/game-data'

type Step = 'site' | 'choice' | 'hairs' | 'magic' | 'result'

/** DEV-only deep-link: ?step=magic|result|choice|hairs */
function initialPreview(): {
  step: Step
  itemId: ItemId | null
  prediction: Prediction | null
} {
  if (!import.meta.env.DEV) {
    return { step: 'site', itemId: null, prediction: null }
  }
  const step = new URLSearchParams(window.location.search).get('step') as Step | 'start' | null
  if (step === 'hairs' || step === 'magic' || step === 'choice') {
    return { step, itemId: 'jug', prediction: null }
  }
  if (step === 'result') {
    return { step, itemId: 'jug', prediction: PREDICTIONS.money }
  }
  return { step: 'site', itemId: null, prediction: null }
}

export function LandingPage() {
  const preview = initialPreview()
  const [step, setStep] = useState<Step>(preview.step)
  const [itemId, setItemId] = useState<ItemId | null>(preview.itemId)
  const [prediction, setPrediction] = useState<Prediction | null>(preview.prediction)
  const [lastPrediction, setLastPrediction] = useState<PredictionId | null>(
    preview.prediction?.id ?? null,
  )

  useEffect(() => {
    track({ event: 'landing_view' })
  }, [])

  useEffect(() => {
    const urls = [
      ...ITEMS.flatMap((i) => [i.idle, i.hover, i.selected]),
      CHAR.invite,
      CHAR.beard,
      CHAR.magic,
      CHAR.wink,
      CHAR.success,
    ]
    let cancelled = false
    const load = () => {
      if (cancelled) return
      for (const src of urls) {
        const img = new Image()
        img.decoding = 'async'
        img.src = src
      }
      const video = document.createElement('video')
      video.preload = 'auto'
      video.muted = true
      video.playsInline = true
      const source = document.createElement('source')
      source.src = MAGIC_ACTIVATE.webm
      source.type = 'video/webm'
      video.appendChild(source)
      video.load()
    }
    const mobile =
      window.matchMedia('(hover: none), (pointer: coarse)').matches ||
      window.innerWidth < 768
    const t = window.setTimeout(load, mobile ? 1600 : 500)
    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [])

  function handleStart() {
    track({ event: 'game_start' })
    setStep('choice')
    track({ event: 'choice_screen_view' })
    window.scrollTo({ top: 0 })
  }

  function handleSelect(id: ItemId) {
    setItemId(id)
    track({ event: 'item_selected', item_id: id })
    setStep('hairs')
  }

  function handleHairsDone() {
    setStep('magic')
  }

  function handleMagicDone() {
    const p = pickPrediction()
    setPrediction(p)
    setLastPrediction(p.id)
    track({ event: 'result_view', prediction_id: p.id, item_id: itemId ?? undefined })
    setStep('result')
  }

  function handleReplay() {
    track({
      event: 'replay_click',
      previous_prediction_id: lastPrediction ?? undefined,
    })
    goHome()
  }

  function goHome() {
    setItemId(null)
    setPrediction(null)
    setStep('site')
    window.scrollTo({ top: 0 })
  }

  if (step === 'site') {
    return (
      <main className="stage stage-marketing">
        <div className="noise" aria-hidden />
        <MarketingSite onStart={handleStart} />
      </main>
    )
  }

  return (
    <main className="stage">
      <div className="noise" aria-hidden />
      {step === 'choice' && <ChoiceScreen onSelect={handleSelect} onHome={goHome} />}
      {step === 'hairs' && (
        <HairHuntScreen onComplete={handleHairsDone} onHome={goHome} />
      )}
      {step === 'magic' && (
        <MagicScreen onDone={handleMagicDone} onHome={goHome} />
      )}
      {step === 'result' && prediction && itemId && (
        <ResultScreen
          prediction={prediction}
          itemId={itemId}
          onReplay={handleReplay}
          onHome={goHome}
        />
      )}
    </main>
  )
}
