import { useWeatherStore } from '../store/weatherStore'
import { formatUpdateTime } from '../utils/time'

export default function Footer() {
  const unit = useWeatherStore((s) => s.unit)
  const setUnit = useWeatherStore((s) => s.setUnit)
  const refreshWeather = useWeatherStore((s) => s.refreshWeather)
  const tz = useWeatherStore((s) => s.currentCity?.timezone ?? 'Asia/Shanghai')
  const curTime = useWeatherStore((s) => s.currentWeather?.time)
  const city = useWeatherStore((s) => s.currentCity)

  return (
    <footer className="footer">
      <div className="footer-left">
        <a
          className="footer-source"
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
        >
          数据来源 Open-Meteo
        </a>
        <span className="footer-updated">
          更新时间{' '}
          {curTime ? formatUpdateTime(new Date(curTime).getTime(), tz) : '--'} · {city?.name ?? ''}
        </span>
      </div>
      <div className="footer-actions">
        <button className="footer-btn" onClick={() => void refreshWeather()}>
          刷新
        </button>
        <div className="unit-toggle" role="group" aria-label="单位切换">
          <button
            className={`unit-btn${unit === 'metric' ? ' on' : ''}`}
            onClick={() => setUnit('metric')}
          >
            ℃
          </button>
          <button
            className={`unit-btn${unit === 'imperial' ? ' on' : ''}`}
            onClick={() => setUnit('imperial')}
          >
            ℉
          </button>
        </div>
      </div>
    </footer>
  )
}
