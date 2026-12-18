const VISITOR_KEY = 'hottab_visitor_id'

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `v_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

export function getVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY)
  if (!id) {
    id = uuid()
    localStorage.setItem(VISITOR_KEY, id)
  }
  return id
}

export type AnalyticsPayload = {
  event: string
  item_id?: string
  prediction_id?: string
  previous_prediction_id?: string
  meta?: Record<string, unknown>
}

export function track(payload: AnalyticsPayload) {
  const body = {
    ...payload,
    visitorId: getVisitorId(),
  }

  void fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {})
}
