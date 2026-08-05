import { useId } from 'react'
import type { CSSProperties } from 'react'

export function WindSpeedViz({ speed }: { speed: number }) {
  const rows = 5
  const active = speed > 1
  return (
    <div className="wind-viz">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="wind-row">
          {active && (
            <div
              className="wind-particle"
              style={
                {
                  '--dur': `${Math.max(0.4, 3 - speed / 28)}s`,
                  '--delay': `${i * 0.16}s`,
                  '--op': Math.min(1, 0.28 + speed / 50),
                } as CSSProperties
              }
            />
          )}
        </div>
      ))}
    </div>
  )
}

export function CompassViz({ dir }: { dir: number }) {
  const angle = ((dir % 360) + 360) % 360
  return (
    <div className="compass-viz">
      <svg viewBox="0 0 80 80" className="compass">
        <circle cx="40" cy="40" r="33" className="compass-ring" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180
          return (
            <line
              key={i}
              x1={40 + Math.cos(a) * 26}
              y1={40 + Math.sin(a) * 26}
              x2={40 + Math.cos(a) * 30}
              y2={40 + Math.sin(a) * 30}
              className="compass-tick"
            />
          )
        })}
        <g className="compass-needle" style={{ transform: `rotate(${angle}deg)` }}>
          <path d="M40 12 L47 40 L40 68 L33 40 Z" className="compass-arrow" />
        </g>
        <circle cx="40" cy="40" r="3.2" className="compass-hub" />
      </svg>
    </div>
  )
}

export function RainViz({ prob, mm }: { prob: number; mm: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const level = Math.max(0, Math.min(100, prob))
  const intensity = Math.min(1, mm / 5)
  return (
    <div className="rain-viz">
      <svg viewBox="0 0 40 52" className="droplet">
        <defs>
          <clipPath id={`drop-clip-${uid}`}>
            <rect x="0" y={52 - (level / 100) * 46} width="40" height={52} />
          </clipPath>
        </defs>
        <path
          d="M20 4 C32 19 38 28 38 35 A18 18 0 1 1 2 35 C2 28 8 19 20 4 Z"
          className="droplet-shape"
        />
        <path
          d="M20 4 C32 19 38 28 38 35 A18 18 0 1 1 2 35 C2 28 8 19 20 4 Z"
          className="droplet-fill"
          style={{ opacity: 0.55 + intensity * 0.45 }}
          clipPath={`url(#drop-clip-${uid})`}
        />
      </svg>
      <span className="droplet-ripple" />
    </div>
  )
}

export function HumidityViz({ hum }: { hum: number }) {
  const r = 17
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, hum))
  return (
    <div
      className="humidity-viz"
      style={{ '--breath': `${2 + (pct / 100) * 3.5}s` } as CSSProperties}
    >
      <svg viewBox="0 0 44 44" className="humidity-ring">
        <circle cx="22" cy="22" r={r} className="ring-track" />
        <circle
          cx="22"
          cy="22"
          r={r}
          className="ring-fill"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
        />
      </svg>
      <span className="humidity-value tabular-nums">{Math.round(pct)}%</span>
    </div>
  )
}

export function UvViz({ uv }: { uv: number }) {
  const pct = (Math.max(0, Math.min(11, uv)) / 11) * 100
  return (
    <div className="uv-viz">
      <div className="uv-bar">
        <div className="uv-marker" style={{ left: `${pct}%` }} />
      </div>
    </div>
  )
}

export function VisibilityViz({ km }: { km: number }) {
  const pct = (Math.max(0, Math.min(16, km)) / 16) * 100
  return (
    <div className="vis-viz">
      <div className="vis-bar">
        <div className="vis-marker" style={{ left: `${pct}%` }} />
      </div>
    </div>
  )
}

export function PressureSparkline({
  series,
  current,
}: {
  series: number[]
  current: number
}) {
  const vals = [...series, current]
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const range = max - min || 1
  const w = 120
  const h = 34
  const step = w / (vals.length - 1)
  const pts = vals.map(
    (v, i) => `${(i * step).toFixed(1)},${(h - ((v - min) / range) * h).toFixed(1)}`,
  )
  const curX = step * (vals.length - 1)
  const curY = h - ((current - min) / range) * h
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="sparkline" preserveAspectRatio="none">
      <polyline points={pts.join(' ')} className="sparkline-line" />
      <circle cx={curX} cy={curY} r="3" className="sparkline-dot" />
    </svg>
  )
}
