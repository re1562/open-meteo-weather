import { useWeatherStore } from '../store/weatherStore'
import { useLocalClock } from '../hooks/useLocalClock'

export default function HeaderBar() {
  const city = useWeatherStore((s) => s.currentCity)
  const setSearchOpen = useWeatherStore((s) => s.setSearchOpen)
  const tz = city?.timezone ?? 'Asia/Shanghai'
  const time = useLocalClock(tz)

  return (
    <header className="header">
      <button className="header-city" onClick={() => setSearchOpen(true)} title="点击切换城市">
        <span className="header-city-name">{city?.name ?? '--'}</span>
        <span className="header-city-admin">
          {city ? `${city.admin}${city.country ? ` · ${city.country}` : ''}` : ''}
        </span>
      </button>
      <div className="header-time tabular-nums">{time}</div>
      <button className="header-search" onClick={() => setSearchOpen(true)}>
        <span>搜索城市</span>
        <kbd>⌘K</kbd>
      </button>
    </header>
  )
}
