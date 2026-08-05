import { useEffect } from 'react'
import { DEFAULT_CITY, useWeatherStore } from './store/weatherStore'
import AmbientBackground from './components/AmbientBackground/AmbientBackground'
import HeaderBar from './components/HeaderBar'
import SearchPalette from './components/SearchPalette'
import NowPanel from './components/NowPanel'
import TimelineRiver from './components/TimelineRiver/TimelineRiver'
import DetailGrid from './components/DetailGrid/DetailGrid'
import Footer from './components/Footer'
import Toast from './components/Toast'

export default function App() {
  const currentCity = useWeatherStore((s) => s.currentCity)
  const switchCity = useWeatherStore((s) => s.switchCity)
  const isSearchOpen = useWeatherStore((s) => s.isSearchOpen)
  const setSearchOpen = useWeatherStore((s) => s.setSearchOpen)

  useEffect(() => {
    void switchCity(currentCity ?? DEFAULT_CITY)
  }, [switchCity])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        const s = useWeatherStore.getState()
        if (s.currentCity) void s.switchCity(s.currentCity, { silent: true })
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(!isSearchOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isSearchOpen, setSearchOpen])

  return (
    <div className="app">
      <AmbientBackground />
      <div className="app-content">
        <HeaderBar />
        <NowPanel />
        <TimelineRiver />
        <DetailGrid />
        <Footer />
      </div>
      <SearchPalette />
      <Toast />
    </div>
  )
}
