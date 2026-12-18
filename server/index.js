import cookieParser from 'cookie-parser'
import cors from 'cors'
import crypto from 'node:crypto'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'store.json')
fs.mkdirSync(DATA_DIR, { recursive: true })

function loadStore() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
  } catch {
    return { events: [], sessions: [], captchas: [], nextId: 1 }
  }
}

function saveStore(store) {
  fs.writeFileSync(DB_FILE, JSON.stringify(store))
}

const PORT = process.env.PORT || 8788
const STATS_PASSWORD = process.env.STATS_PASSWORD || 'hottabadmin'
const SESSION_COOKIE = 'hottab_stats_session'
const DIST_DIR = path.join(__dirname, '../web/dist')
const PUBLIC_OG_DIR = path.join(__dirname, '../web/public/og')

const ALLOWED_EVENTS = new Set([
  'landing_view',
  'game_start',
  'choice_screen_view',
  'item_selected',
  'hair_hunt_view',
  'hair_catch',
  'hair_miss',
  'hairs_collected',
  'magic_screen_view',
  'magic_activate',
  'result_view',
  'share_click',
  'card_download',
  'replay_click',
  'ticket_cta_click',
])

const PREDICTION_META = {
  lucky: {
    title: 'ТЫ В СПИСКЕ СЧАСТЛИВЧИКОВ',
    description:
      'В новом году тебя ждёт столько счастливых совпадений, что ты начнёшь подозревать в них волшебство. И будешь совершенно прав!',
  },
  love: {
    title: 'ЛЮБОВЬ УЖЕ В ПУТИ',
    description:
      'В новом году тебя ждёт встреча, от которой даже у Хоттабыча защекочет сердце. Кажется, это будет что-то особенное!',
  },
  money: {
    title: 'ДЕНЬГИ, НЕ ТЕРЯЙТЕ ДОРОГУ!',
    description:
      'В 2027 году твои желания станут масштабнее, а возможности — шире. Хоттабыч уже присматривает для тебя сундук побольше.',
  },
  twist: {
    title: 'ЖДИ СЮЖЕТНЫЙ ПОВОРОТ',
    description:
      'В новом году тебя ждёт событие, которое изменит привычный ход вещей. Хоттабыч советует не пропустить ни одной главы!',
  },
  legend: {
    title: 'ЭТО БУДЕТ ЛЕГЕНДАРНО',
    description:
      'В 2027 году тебя ждут приключения, о которых захочется рассказывать снова и снова. Хоттабыч уже готовит ковёр-самолёт!',
  },
}

const app = express()
app.set('trust proxy', 1)
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '256kb' }))
app.use(cookieParser())

app.post('/api/events', (req, res) => {
  const {
    event,
    visitorId,
    item_id,
    prediction_id,
    previous_prediction_id,
    meta,
  } = req.body || {}
  if (!event || !ALLOWED_EVENTS.has(event) || !visitorId || typeof visitorId !== 'string') {
    return res.status(400).json({ ok: false, error: 'invalid_event' })
  }
  const store = loadStore()
  store.events.push({
    id: store.nextId++,
    event,
    visitor_id: visitorId.slice(0, 64),
    item_id: item_id ? String(item_id).slice(0, 64) : null,
    prediction_id: prediction_id ? String(prediction_id).slice(0, 64) : null,
    previous_prediction_id: previous_prediction_id
      ? String(previous_prediction_id).slice(0, 64)
      : null,
    meta: meta || null,
    created_at: new Date().toISOString(),
  })
  if (store.events.length > 50000) store.events = store.events.slice(-50000)
  saveStore(store)
  res.json({ ok: true })
})

function makeCaptcha() {
  const a = 2 + Math.floor(Math.random() * 8)
  const b = 1 + Math.floor(Math.random() * 9)
  const id = crypto.randomBytes(16).toString('hex')
  const answer = String(a + b)
  const store = loadStore()
  const now = Date.now()
  store.captchas = store.captchas.filter((c) => now - c.created_at < 10 * 60 * 1000)
  store.captchas.push({ id, answer, created_at: now })
  saveStore(store)

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="72" viewBox="0 0 220 72">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A2340"/>
      <stop offset="100%" stop-color="#0d1428"/>
    </linearGradient>
  </defs>
  <rect width="220" height="72" rx="12" fill="url(#g)"/>
  <line x1="12" y1="20" x2="208" y2="52" stroke="#E8C56A55" stroke-width="2"/>
  <line x1="20" y1="58" x2="200" y2="16" stroke="#3EC6C044" stroke-width="2"/>
  <text x="110" y="46" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#E8C56A" letter-spacing="2">${a} + ${b} = ?</text>
</svg>`

  return {
    id,
    image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
  }
}

app.get('/api/stats/captcha', (_req, res) => {
  res.json(makeCaptcha())
})

function getSession(req) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (!token) return null
  const store = loadStore()
  return store.sessions.find((s) => s.token === token) || null
}

app.get('/api/stats/me', (req, res) => {
  res.json({ ok: true, authenticated: Boolean(getSession(req)) })
})

app.post('/api/stats/login', (req, res) => {
  const { password, captchaId, captchaAnswer } = req.body || {}
  const store = loadStore()
  const idx = store.captchas.findIndex((c) => c.id === captchaId)
  const row = idx >= 0 ? store.captchas[idx] : null
  if (!row || Date.now() - row.created_at > 10 * 60 * 1000) {
    return res.status(400).json({ ok: false, error: 'captcha_expired' })
  }
  store.captchas.splice(idx, 1)
  saveStore(store)
  if (String(captchaAnswer).trim() !== row.answer) {
    return res.status(400).json({ ok: false, error: 'captcha_invalid' })
  }
  if (password !== STATS_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'bad_password' })
  }
  const token = crypto.randomBytes(32).toString('hex')
  store.sessions.push({ token, created_at: new Date().toISOString() })
  saveStore(store)
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 12 * 60 * 60 * 1000,
  })
  res.json({ ok: true })
})

app.post('/api/stats/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE]
  if (token) {
    const store = loadStore()
    store.sessions = store.sessions.filter((s) => s.token !== token)
    saveStore(store)
  }
  res.clearCookie(SESSION_COOKIE)
  res.json({ ok: true })
})

function requireAuth(req, res, next) {
  if (!getSession(req)) return res.status(401).json({ ok: false, error: 'unauthorized' })
  next()
}

app.get('/api/stats/metrics', requireAuth, (_req, res) => {
  const store = loadStore()
  const events = store.events
  const count = (event) => events.filter((e) => e.event === event).length
  const uniqueVisitors = new Set(
    events.filter((e) => e.event === 'landing_view').map((e) => e.visitor_id),
  ).size
  const gameStarts = count('game_start')
  const results = count('result_view')
  const landingViews = count('landing_view')
  const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : 0)

  const predictionMap = new Map()
  const itemMap = new Map()
  for (const e of events) {
    if (e.event === 'result_view' && e.prediction_id) {
      predictionMap.set(e.prediction_id, (predictionMap.get(e.prediction_id) || 0) + 1)
    }
    if (e.event === 'item_selected' && e.item_id) {
      itemMap.set(e.item_id, (itemMap.get(e.item_id) || 0) + 1)
    }
  }

  const metrics = [
    { key: 'unique_users', label: 'Уникальные пользователи', value: uniqueVisitors },
    { key: 'landing_view', label: 'Просмотры лендинга', value: landingViews },
    { key: 'game_start', label: 'Начала игры', value: gameStarts },
    {
      key: 'conversion_start',
      label: 'Конверсия просмотр → старт, %',
      value: pct(gameStarts, uniqueVisitors || landingViews),
    },
    { key: 'item_selected', label: 'Выборы предметов', value: count('item_selected') },
    { key: 'hair_catch', label: 'Успешные захваты волос', value: count('hair_catch') },
    { key: 'hair_miss', label: 'Пропуски волос', value: count('hair_miss') },
    { key: 'hairs_collected', label: 'Сборы трёх волос', value: count('hairs_collected') },
    { key: 'magic_activate', label: 'Активации магии', value: count('magic_activate') },
    { key: 'result_view', label: 'Полученные предсказания', value: results },
    {
      key: 'completion_rate',
      label: 'Доля завершивших игру, %',
      value: pct(results, gameStarts),
    },
    { key: 'share_click', label: 'Нажатия «Поделиться»', value: count('share_click') },
    { key: 'card_download', label: 'Скачивания карточек', value: count('card_download') },
    { key: 'replay_click', label: 'Повторные прохождения', value: count('replay_click') },
    { key: 'ticket_cta_click', label: 'Переходы к билетам', value: count('ticket_cta_click') },
  ]

  res.json({
    ok: true,
    generatedAt: new Date().toISOString(),
    metrics,
    predictions: [...predictionMap.entries()]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
    items: [...itemMap.entries()]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
  })
})

app.get('/api/stats/events', requireAuth, (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 500, 5000)
  const store = loadStore()
  const rows = [...store.events].reverse().slice(0, limit)
  res.json({ ok: true, rows })
})

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

app.use('/og', express.static(path.join(DIST_DIR, 'og'), { maxAge: '1h' }))
app.use('/og', express.static(PUBLIC_OG_DIR, { maxAge: '1h' }))

app.get('/r/:predictionId', (req, res) => {
  const id = req.params.predictionId
  const prediction = PREDICTION_META[id]
  if (!prediction) return res.redirect('/')

  const base = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`
  const title = `Хоттабыч предсказал мне: ${prediction.title}`
  const image = `${base}/og/${id}.png`
  const shareUrl = `${base}/r/${id}`

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(title)} — Хоттабыч</title>
  <meta name="description" content="${escHtml(prediction.description)}" />
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(prediction.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escHtml(shareUrl)}" />
  <meta property="og:image" content="${escHtml(image)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escHtml(title)}" />
  <meta name="twitter:image" content="${escHtml(image)}" />
  <link rel="canonical" href="${escHtml(base)}/" />
  <meta http-equiv="refresh" content="0; url=/" />
</head>
<body>
  <a href="/">Хоттабыч — пройти игру</a>
  <script>location.replace('/')</script>
</body>
</html>`

  res.set('Cache-Control', 'public, max-age=300').type('html').send(html)
})

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { maxAge: '1h', index: false }))
  app.get(/^(?!\/api(?:\/|$)|\/r\/|\/og(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Hottab server on http://localhost:${PORT}`)
  if (fs.existsSync(DIST_DIR)) {
    console.log(`Serving frontend from ${DIST_DIR}`)
  } else {
    console.log(`No web/dist yet — run "cd web && npm run build" for production static`)
  }
})
