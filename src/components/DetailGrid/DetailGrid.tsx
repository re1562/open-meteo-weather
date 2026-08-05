import type { ReactNode } from 'react'
import { useWeatherStore } from '../../store/weatherStore'
import type { HourlyPoint } from '../../types'
import { windDirectionFull, windDirectionText } from '../../utils/weather'
import {
  convertVisibility,
  convertWind,
  fmtNumber,
  fmtPrecip,
  fmtPressure,
  fmtVisibility,
} from '../../utils/units'
import {
  CompassViz,
  HumidityViz,
  PressureSparkline,
  RainViz,
  UvViz,
  VisibilityViz,
  WindSpeedViz,
} from './cells'

interface CellProps {
  title: string
  value: string
  unit?: string
  sub?: string
  trend?: string
  children?: ReactNode
}

function MetricCell({ title, value, unit, sub, trend, children }: CellProps) {
  return (
    <div className="cell">
      <div className="cell-title">{title}</div>
      <div className="cell-viz">{children}</div>
      <div className="cell-foot">
        <span className="cell-value tabular-nums">{value}</span>
        {unit && <span className="cell-unit">{unit}</span>}
        {trend && <span className="cell-trend">{trend}</span>}
      </div>
      {sub && <div className="cell-sub">{sub}</div>}
    </div>
  )
}

function delta(cur: number, prev: number | null | undefined): string {
  if (prev == null || Number.isNaN(prev)) return ''
  const d = cur - prev
  if (d > 0.05) return '↑'
  if (d < -0.05) return '↓'
  return '→'
}

export default function DetailGrid() {
  const hourly = useWeatherStore((s) => s.hourlyData)
  const index = useWeatherStore((s) => s.selectedTimeIndex)
  const unit = useWeatherStore((s) => s.unit)

  if (!hourly.length) return null
  const point: HourlyPoint = hourly[index]
  const prev = index > 0 ? hourly[index - 1] : null

  const windUnit = unit === 'imperial' ? 'mph' : 'km/h'
  const pressureSeries = hourly.slice(Math.max(0, hourly.length - 24)).map((p) => p.pressure)

  return (
    <section className="detail-grid">
      <MetricCell
        title="风速"
        value={fmtNumber(convertWind(point.windSpeed, unit))}
        unit={windUnit}
        sub={windDirectionFull(point.windDirection)}
        trend={delta(point.windSpeed, prev?.windSpeed)}
      >
        <WindSpeedViz speed={point.windSpeed} />
      </MetricCell>

      <MetricCell
        title="风向"
        value={windDirectionText(point.windDirection)}
        unit={`${Math.round(((point.windDirection % 360) + 360) % 360)}°`}
        sub="实时指向"
      >
        <CompassViz dir={point.windDirection} />
      </MetricCell>

      <MetricCell
        title="降雨"
        value={`${Math.round(point.precipProbability)}%`}
        unit="概率"
        sub={`${fmtPrecip(point.precipitation, unit)} 降水`}
        trend={delta(point.precipProbability, prev?.precipProbability)}
      >
        <RainViz prob={point.precipProbability} mm={point.precipitation} />
      </MetricCell>

      <MetricCell
        title="湿度"
        value={`${Math.round(point.humidity)}%`}
        sub="呼吸感"
        trend={delta(point.humidity, prev?.humidity)}
      >
        <HumidityViz hum={point.humidity} />
      </MetricCell>

      <MetricCell
        title="紫外线"
        value={fmtNumber(point.uvIndex, 0)}
        unit="UV 指数"
        sub={point.uvIndex < 3 ? '低' : point.uvIndex < 6 ? '中' : point.uvIndex < 8 ? '高' : '很高'}
      >
        <UvViz uv={point.uvIndex} />
      </MetricCell>

      <MetricCell
        title="能见度"
        value={fmtVisibility(point.visibility, unit)}
        sub="清晰 → 雾化"
      >
        <VisibilityViz km={convertVisibility(point.visibility, unit)} />
      </MetricCell>

      <MetricCell
        title="气压"
        value={fmtPressure(point.pressure, unit)}
        sub="近 24 小时趋势"
        trend={delta(point.pressure, prev?.pressure)}
      >
        <PressureSparkline series={pressureSeries} current={point.pressure} />
      </MetricCell>
    </section>
  )
}
