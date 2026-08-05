import { useWeatherStore } from '../store/weatherStore'
import { useCountUp } from '../hooks/useCountUp'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { CONDITION_PHRASES } from '../utils/weather'
import { convertTemp, fmtPressure, fmtTemp } from '../utils/units'
import { formatFullLabel, formatHourLabel } from '../utils/time'

export default function NowPanel() {
  const point = useWeatherStore((s) => s.hourlyData[s.selectedTimeIndex])
  const current = useWeatherStore((s) => s.currentWeather)
  const loading = useWeatherStore((s) => s.weatherLoading)
  const unit = useWeatherStore((s) => s.unit)
  const index = useWeatherStore((s) => s.selectedTimeIndex)
  const tz = useWeatherStore((s) => s.currentCity?.timezone ?? 'Asia/Shanghai')
  const reduced = usePrefersReducedMotion()

  const disp = useCountUp(point ? convertTemp(point.temperature, unit) : 0, 600, !reduced)

  if (loading && !point) {
    return (
      <section className="now-panel">
        <div className="skeleton skeleton-temp" />
        <div className="skeleton-line" style={{ width: 140 }} />
      </section>
    )
  }
  if (!point) return null

  const phrase = CONDITION_PHRASES[point.condition]
  const badge = index === 0 ? '现在' : formatFullLabel(point.time, tz)

  return (
    <section className="now-panel">
      <span className="now-badge">{badge}</span>
      <div className="now-temp-row">
        <span className="now-temp tabular-nums">{Math.round(disp)}</span>
        <span className="now-unit">{unit === 'imperial' ? '°F' : '°C'}</span>
      </div>
      <div className="now-phrase">{phrase}</div>
      <div className="now-feels">体感 {fmtTemp(convertTemp(point.feelsLike, unit))}</div>
      <div className="now-pressure">{fmtPressure(point.pressure, unit)}</div>
      {index === 0 && current && (
        <div className="sun-times">
          <span>日出 {formatHourLabel(current.sunrise, tz)}</span>
          <span className="sun-dot">·</span>
          <span>日落 {formatHourLabel(current.sunset, tz)}</span>
        </div>
      )}
    </section>
  )
}
