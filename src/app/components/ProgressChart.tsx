import { useMemo, useState } from 'react'
import type { ProgressRecord } from '../../shared/types'

type Metric = 'body_weight' | 'pullup_max' | 'dip_max' | 'muscleup_max' | 'weighted_pullup_max' | 'weighted_dip_max'

const metrics: { key: Metric; label: string; unit: string }[] = [
  { key: 'pullup_max', label: 'Max pull-ups', unit: 'reps' },
  { key: 'dip_max', label: 'Max dips', unit: 'reps' },
  { key: 'weighted_pullup_max', label: 'Weighted pull-up', unit: 'kg' },
  { key: 'weighted_dip_max', label: 'Weighted dip', unit: 'kg' },
  { key: 'muscleup_max', label: 'Muscle-ups', unit: 'reps' },
  { key: 'body_weight', label: 'Body weight', unit: 'kg' },
]

export function ProgressChart({ records }: { records: ProgressRecord[] }) {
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
        <p className="label">Chart</p>
        <p className="mt-3 text-[14px] text-steel">Add two records to see the line.</p>
      </div>
    )
  }

  if (points.length === 0) {
    return (
      <div className="border border-line bg-paper p-6">
        <MetricPicker metric={metric} onChange={setMetric} />
        <p className="mt-8 border border-dashed border-line-2 bg-bone p-6 text-center text-[13px] text-steel">
          No data for {active.label.toLowerCase()} yet. Add a record with this number.
        </p>
      </div>
    )
  }

  const last = points[points.length - 1]
  const first = points[0]
  const delta = last.value - first.value
  const line = chart.coords.map((coord) => `${coord.x},${coord.y}`).join(' ')
  const area = `${chart.pad.left},${chart.height - chart.pad.bottom} ${line} ${chart.coords[chart.coords.length - 1].x},${chart.height - chart.pad.bottom}`

  return (
    <div className="border border-line bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <MetricPicker metric={metric} onChange={setMetric} />
        <div className="text-end">
          <p className="label">{active.label}</p>
          <p className="mt-1 text-[13px] tabular-nums">
            {last.value} {active.unit}
            <span className={`ms-2 text-[11px] ${delta > 0 ? 'text-moss' : delta < 0 ? 'text-ember' : 'text-steel'}`}>
              {delta > 0 ? '+' : ''}
              {delta === 0 ? 'no change' : `${delta} since first record`}
            </span>
          </p>
        </div>
      </div>
      <div className="p-3 sm:p-5">
        <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="h-auto w-full" role="img" aria-label={`${active.label} over time`}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = chart.pad.top + ratio * (chart.height - chart.pad.top - chart.pad.bottom)
            return <line key={ratio} x1={chart.pad.left} x2={chart.width - chart.pad.right} y1={y} y2={y} stroke="#d9d4c6" strokeWidth="1" strokeDasharray={ratio === 1 ? '0' : '2 5'} />
          })}
          <polygon points={area} fill="#bf461f" opacity="0.08" />
          <polyline points={line} fill="none" stroke="#12120f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {chart.coords.map((coord, index) => (
            <g key={coord.point.date + index}>
              <circle cx={coord.x} cy={coord.y} r="9" fill="transparent">
                <title>{`${coord.point.date}: ${coord.point.value} ${active.unit}`}</title>
              </circle>
              <circle cx={coord.x} cy={coord.y} r="4" fill="#fbf9f4" stroke="#bf461f" strokeWidth="2" />
              {index === chart.coords.length - 1 ? (
                <text x={coord.x} y={coord.y - 12} textAnchor="middle" fontSize="11" fill="#12120f" fontFamily="ui-monospace, monospace">
                  {coord.point.value}
                </text>
              ) : null}
            </g>
          ))}
          <text x={chart.pad.left} y={chart.height - 10} fontSize="10" fill="#6f6c62" fontFamily="ui-monospace, monospace">
            {first.date}
          </text>
          <text x={chart.width - chart.pad.right} y={chart.height - 10} textAnchor="end" fontSize="10" fill="#6f6c62" fontFamily="ui-monospace, monospace">
            {last.date}
          </text>
        </svg>
      </div>
    </div>
  )
}

function MetricPicker({ metric, onChange }: { metric: Metric; onChange: (metric: Metric) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {metrics.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={`border px-2.5 py-1 text-[11px] ${metric === item.key ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
