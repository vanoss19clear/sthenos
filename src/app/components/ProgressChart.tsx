import { useMemo, useState } from 'react'
import type { ProgressRecord } from '../../shared/types'
import { formatDate } from '../lib/api'
import { useI18n } from '../lib/i18n'

type Metric = 'body_weight' | 'pullup_max' | 'dip_max' | 'muscleup_max' | 'weighted_pullup_max' | 'weighted_dip_max'

const metrics: { key: Metric; label: string; unit: string }[] = [
  { key: 'pullup_max', label: 'chart.pullup', unit: 'chart.reps' },
  { key: 'dip_max', label: 'chart.dip', unit: 'chart.reps' },
  { key: 'weighted_pullup_max', label: 'chart.weightedPullup', unit: 'chart.kg' },
  { key: 'weighted_dip_max', label: 'chart.weightedDip', unit: 'chart.kg' },
  { key: 'muscleup_max', label: 'chart.muscleup', unit: 'chart.reps' },
  { key: 'body_weight', label: 'chart.bodyweight', unit: 'chart.kg' },
]

export function ProgressChart({ records }: { records: ProgressRecord[] }) {
  const { t, fmt, locale } = useI18n()
  const [metric, setMetric] = useState<Metric>('pullup_max')
  const points = useMemo(() => {
    return records
      .filter((record) => record[metric] !== null && record[metric] !== undefined)
      .map((record) => ({ date: record.record_date, value: Number(record[metric]) }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [records, metric])
  const active = metrics.find((item) => item.key === metric)!

  const chart = useMemo(() => {
    const width = 760
    const height = 260
    const pad = { top: 20, right: 24, bottom: 34, left: 40 }
    if (points.length === 0) return { width, height, pad, coords: [] as { x: number; y: number; point: { date: string; value: number } }[] }
    const values = points.map((point) => point.value)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const low = Math.max(0, min - span * 0.15)
    const high = max + span * 0.15
    const coords = points.map((point, index) => {
      const x = pad.left + (points.length === 1 ? (width - pad.left - pad.right) / 2 : (index / (points.length - 1)) * (width - pad.left - pad.right))
      const y = pad.top + (1 - (point.value - low) / (high - low)) * (height - pad.top - pad.bottom)
      return { x, y, point }
    })
    return { width, height, pad, coords, low, high }
  }, [points])

  if (records.length === 0) {
    return (
      <div className="grid-lines-dark border border-line bg-paper p-8 text-center">
        <p className="label">{t('nav.progress')}</p>
        <p className="mt-3 text-[14px] text-steel">{t('chart.empty')}</p>
      </div>
    )
  }

  if (points.length === 0) {
    return (
      <div className="border border-line bg-paper p-6">
        <MetricPicker metric={metric} onChange={setMetric} />
        <p className="mt-8 border border-dashed border-line-2 bg-bone p-6 text-center text-[13px] text-steel">{t('chart.noData')}</p>
      </div>
    )
  }

  const last = points[points.length - 1]
  const first = points[0]
  const delta = last.value - first.value
  const line = chart.coords.map((coord) => `${coord.x},${coord.y}`).join(' ')
  const area = `${chart.pad.left},${chart.height - chart.pad.bottom} ${line} ${chart.coords[chart.coords.length - 1].x},${chart.height - chart.pad.bottom}`
  const deltaText = delta === 0 ? t('chart.noChange') : `${delta > 0 ? '+' : ''}${fmt(delta)} ${t('chart.sinceFirst')}`

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:px-6">
        <MetricPicker metric={metric} onChange={setMetric} />
        <div className="text-end">
          <p className="label">{t(active.label)}</p>
          <p className="mt-1 text-[13px] tabular-nums">
            {fmt(last.value)} {t(active.unit)}
            <span className={`ms-2 text-[11px] ${delta > 0 ? 'text-moss' : delta < 0 ? 'text-ember' : 'text-steel'}`}>{deltaText}</span>
          </p>
        </div>
      </div>
      <div className="p-3 sm:p-5">
        <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="h-auto w-full" role="img" aria-label={`${t(active.label)} — ${t('nav.progress')}`}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = chart.pad.top + ratio * (chart.height - chart.pad.top - chart.pad.bottom)
            return <line key={ratio} x1={chart.pad.left} x2={chart.width - chart.pad.right} y1={y} y2={y} stroke="var(--color-line)" strokeWidth="1" strokeDasharray={ratio === 1 ? '0' : '2 5'} />
          })}
          <polygon points={area} fill="var(--color-ember)" fillOpacity="0.08" className="chart-area" />
          <polyline points={line} fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="chart-draw" />
          {chart.coords.map((coord, index) => (
            <g key={coord.point.date + index}>
              <circle cx={coord.x} cy={coord.y} r="9" fill="transparent">
                <title>{`${formatDate(coord.point.date, locale)}: ${fmt(coord.point.value)} ${t(active.unit)}`}</title>
              </circle>
              <circle cx={coord.x} cy={coord.y} r="4" fill="var(--color-paper)" stroke="var(--color-ember)" strokeWidth="2" />
              {index === chart.coords.length - 1 ? (
                <text x={coord.x} y={coord.y - 12} textAnchor="middle" fontSize="11" fill="var(--color-ink)" fontFamily="ui-monospace, monospace">
                  {fmt(coord.point.value)}
                </text>
              ) : null}
            </g>
          ))}
          <text x={chart.pad.left} y={chart.height - 10} fontSize="10" fill="var(--color-steel)" fontFamily="ui-monospace, monospace">
            {formatDate(first.date, locale)}
          </text>
          <text x={chart.width - chart.pad.right} y={chart.height - 10} textAnchor="end" fontSize="10" fill="var(--color-steel)" fontFamily="ui-monospace, monospace">
            {formatDate(last.date, locale)}
          </text>
        </svg>
      </div>
    </div>
  )
}

function MetricPicker({ metric, onChange }: { metric: Metric; onChange: (metric: Metric) => void }) {
  const { t } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {metrics.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          aria-pressed={metric === item.key}
          className={`rounded-full border px-3 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors duration-[var(--dur-2)] ${metric === item.key ? 'border-ink bg-ink text-bone' : 'border-line bg-bone text-steel hover:border-ink hover:text-ink'}`}
        >
          {t(item.label)}
        </button>
      ))}
    </div>
  )
}
