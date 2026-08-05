import { useEffect, useRef, useState } from 'react'
import { getGradient, temperatureTint } from '../../utils/gradients'
import { useWeatherStore } from '../../store/weatherStore'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import ParticleField from './ParticleField'
import WeatherScape from './WeatherScape'

interface Layer {
  id: number
  from: string
  to: string
  accent: string
  fade?: boolean
}

export default function AmbientBackground() {
  const condition = useWeatherStore((s) => s.currentWeather?.condition ?? 'clear')
  const isDay = useWeatherStore((s) => s.currentWeather?.isDay ?? true)
  const windSpeed = useWeatherStore((s) => s.currentWeather?.windSpeed ?? 8)
  const precipitation = useWeatherStore((s) => s.currentWeather?.precipitation ?? 0)
  const temperature = useWeatherStore((s) => s.currentWeather?.temperature ?? 20)
  const reducedMotion = usePrefersReducedMotion()

  const [layers, setLayers] = useState<Layer[]>(() => [
    { id: 0, fade: true, ...getGradient(condition, isDay) },
  ])
  const seq = useRef(1)

  useEffect(() => {
    const spec = getGradient(condition, isDay)
    const id = seq.current++
    const next = { id, ...spec }
    setLayers((prev) => [...prev, next])
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setLayers((prev) => prev.map((l) => ({ ...l, fade: l.id === id })))
      })
    })
    const timer = setTimeout(() => {
      setLayers((prev) => prev.filter((l) => l.id === id || !l.fade))
    }, 1000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [condition, isDay])

  const tint = temperatureTint(temperature)

  return (
    <div className="ambient" aria-hidden="true">
      {layers.map((layer) => (
        <div
          key={layer.id}
          className={`ambient-layer${layer.fade ? ' is-active' : ''}`}
          style={{
            background: `linear-gradient(160deg, ${layer.from} 0%, ${layer.to} 100%)`,
          }}
        />
      ))}
      <WeatherScape condition={condition} isDay={isDay} reducedMotion={reducedMotion} />
      <ParticleField
        condition={condition}
        isDay={isDay}
        windSpeed={windSpeed}
        precipitation={precipitation}
        disabled={reducedMotion}
      />
      <div
        className="ambient-grade"
        style={{
          background: `radial-gradient(120% 105% at 50% 100%, ${tint}, transparent 72%)`,
        }}
      />
      <div className="ambient-light-top" />
      <div className="ambient-vignette" />
      <div className="ambient-grain" />
    </div>
  )
}
