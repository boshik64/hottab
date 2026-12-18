import * as XLSX from 'xlsx'

export type MetricRow = {
  key: string
  label: string
  value: number
}

export function exportMetricsToExcel(opts: {
  metrics: MetricRow[]
  predictions?: { id: string; label: string; count: number }[]
  items?: { id: string; label: string; count: number }[]
  filename?: string
}) {
  const wb = XLSX.utils.book_new()

  const metricsSheet = XLSX.utils.aoa_to_sheet([
    ['Метрика', 'Значение'],
    ...opts.metrics.map((m) => [m.label, m.value]),
  ])
  XLSX.utils.book_append_sheet(wb, metricsSheet, 'Метрики')

  if (opts.items?.length) {
    const sheet = XLSX.utils.aoa_to_sheet([
      ['Предмет', 'Выборов'],
      ...opts.items.map((i) => [i.label, i.count]),
    ])
    XLSX.utils.book_append_sheet(wb, sheet, 'Предметы')
  }

  if (opts.predictions?.length) {
    const sheet = XLSX.utils.aoa_to_sheet([
      ['Предсказание', 'Выпадений'],
      ...opts.predictions.map((p) => [p.label, p.count]),
    ])
    XLSX.utils.book_append_sheet(wb, sheet, 'Предсказания')
  }

  XLSX.writeFile(wb, opts.filename || 'hottabych-metrics.xlsx')
}
