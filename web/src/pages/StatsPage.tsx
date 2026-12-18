import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { DownloadIcon, LogOutIcon, RefreshCwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { exportMetricsToExcel, type MetricRow } from '@/lib/export-excel'
import { ITEMS, PREDICTIONS } from '@/lib/game-data'

type MetricsResponse = {
  ok: boolean
  generatedAt: string
  metrics: MetricRow[]
  predictions: { id: string; count: number }[]
  items: { id: string; count: number }[]
}

const ITEM_LABELS = Object.fromEntries(ITEMS.map((i) => [i.id, i.title]))
const PRED_LABELS = Object.fromEntries(
  Object.values(PREDICTIONS).map((p) => [p.id, p.title]),
)

export function StatsPage() {
  const [authLoading, setAuthLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [captchaId, setCaptchaId] = useState('')
  const [captchaImage, setCaptchaImage] = useState('')
  const [captchaAnswer, setCaptchaAnswer] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [data, setData] = useState<MetricsResponse | null>(null)
  const [loadingMetrics, setLoadingMetrics] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  async function loadCaptcha() {
    const res = await fetch('/api/stats/captcha')
    const json = await res.json()
    setCaptchaId(json.id)
    setCaptchaImage(json.image)
    setCaptchaAnswer('')
  }

  async function loadMetrics() {
    setLoadingMetrics(true)
    try {
      const res = await fetch('/api/stats/metrics', { credentials: 'include' })
      if (res.status === 401) {
        setAuthenticated(false)
        setData(null)
        await loadCaptcha()
        return
      }
      if (!res.ok) throw new Error('metrics_failed')
      const json = (await res.json()) as MetricsResponse
      setData(json)
      setSelected(new Set(json.metrics.map((m) => m.key)))
    } catch {
      toast.error('Не удалось загрузить метрики')
    } finally {
      setLoadingMetrics(false)
    }
  }

  async function checkAuth() {
    setAuthLoading(true)
    try {
      const res = await fetch('/api/stats/me', { credentials: 'include' })
      const json = await res.json()
      const ok = Boolean(json.authenticated)
      setAuthenticated(ok)
      if (!ok) {
        await loadCaptcha()
        return
      }
      await loadMetrics()
    } catch {
      setAuthenticated(false)
      await loadCaptcha()
    } finally {
      setAuthLoading(false)
    }
  }

  useEffect(() => {
    void checkAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setLoginBusy(true)
    try {
      const res = await fetch('/api/stats/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, captchaId, captchaAnswer }),
      })
      const json = await res.json()
      if (!res.ok) {
        const map: Record<string, string> = {
          captcha_invalid: 'Неверный ответ капчи',
          captcha_expired: 'Капча устарела, обновите',
          bad_password: 'Неверный пароль',
        }
        toast.error(map[json.error] || 'Ошибка входа')
        await loadCaptcha()
        return
      }
      setAuthenticated(true)
      setPassword('')
      toast.success('Вход выполнен')
      await loadMetrics()
    } catch {
      toast.error('Сервер недоступен')
    } finally {
      setLoginBusy(false)
    }
  }

  async function handleLogout() {
    await fetch('/api/stats/logout', { method: 'POST', credentials: 'include' })
    setAuthenticated(false)
    setData(null)
    await loadCaptcha()
  }

  function toggleMetric(key: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const exportRows = useMemo(
    () => (data?.metrics || []).filter((m) => selected.has(m.key)),
    [data, selected],
  )

  function handleExport() {
    if (!data || !exportRows.length) {
      toast.error('Выберите метрики для экспорта')
      return
    }
    exportMetricsToExcel({
      metrics: exportRows,
      items: data.items.map((i) => ({
        id: i.id,
        label: ITEM_LABELS[i.id] || i.id,
        count: i.count,
      })),
      predictions: data.predictions.map((p) => ({
        id: p.id,
        label: PRED_LABELS[p.id] || p.id,
        count: p.count,
      })),
    })
    toast.success('Excel сохранён')
  }

  if (authLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#0d1428] text-[#f7f3ea]">
        Загрузка…
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#0d1428] px-4 text-[#f7f3ea]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1a2340] p-6 shadow-xl"
        >
          <h1 className="font-display text-2xl font-bold text-[#e8c56a]">Статистика Хоттабыч</h1>
          <p className="mt-1 text-sm text-[#c8c0b0]">Вход по паролю и капче</p>
          <label className="mt-5 block text-sm">
            Пароль
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#0d1428] px-3 py-2 outline-none focus:border-[#e8c56a]"
              required
            />
          </label>
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm">Капча</span>
              <button
                type="button"
                className="text-xs text-[#3ec6c0] underline"
                onClick={() => void loadCaptcha()}
              >
                Обновить
              </button>
            </div>
            {captchaImage && (
              <img src={captchaImage} alt="Капча" className="mt-2 h-16 w-auto rounded-lg" />
            )}
            <input
              type="text"
              inputMode="numeric"
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value)}
              className="mt-2 w-full rounded-lg border border-white/15 bg-[#0d1428] px-3 py-2 outline-none focus:border-[#e8c56a]"
              placeholder="Ответ"
              required
            />
          </div>
          <button type="submit" className="btn-primary mt-5 w-full" disabled={loginBusy}>
            {loginBusy ? 'Входим…' : 'Войти'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-[#0d1428] px-4 py-8 text-[#f7f3ea]">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#e8c56a]">Метрики</h1>
            <p className="text-sm text-[#c8c0b0]">
              Обновлено:{' '}
              {data ? new Date(data.generatedAt).toLocaleString('ru-RU') : '—'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => void loadMetrics()}
              disabled={loadingMetrics}
            >
              <RefreshCwIcon className="size-4" />
              Обновить
            </button>
            <button type="button" className="btn-ghost" onClick={handleExport}>
              <DownloadIcon className="size-4" />
              Excel
            </button>
            <button type="button" className="btn-ghost" onClick={() => void handleLogout()}>
              <LogOutIcon className="size-4" />
              Выйти
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-[#c8c0b0]">
              <tr>
                <th className="px-3 py-2 font-medium">Экспорт</th>
                <th className="px-3 py-2 font-medium">Метрика</th>
                <th className="px-3 py-2 font-medium text-right">Значение</th>
              </tr>
            </thead>
            <tbody>
              {(data?.metrics || []).map((m) => (
                <tr key={m.key} className="border-t border-white/10">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selected.has(m.key)}
                      onChange={() => toggleMetric(m.key)}
                    />
                  </td>
                  <td className="px-3 py-2">{m.label}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">{m.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 p-4">
            <h2 className="font-display text-xl text-[#e8c56a]">Предметы</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(data?.items || []).map((i) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span>{ITEM_LABELS[i.id] || i.id}</span>
                  <span className="font-semibold tabular-nums">{i.count}</span>
                </li>
              ))}
              {!data?.items?.length && (
                <li className="text-[#c8c0b0]">Пока нет данных</li>
              )}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <h2 className="font-display text-xl text-[#e8c56a]">Предсказания</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(data?.predictions || []).map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <span className="line-clamp-1">{PRED_LABELS[p.id] || p.id}</span>
                  <span className="font-semibold tabular-nums">{p.count}</span>
                </li>
              ))}
              {!data?.predictions?.length && (
                <li className="text-[#c8c0b0]">Пока нет данных</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
