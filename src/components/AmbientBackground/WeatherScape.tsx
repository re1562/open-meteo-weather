import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Condition } from '../../types'

interface CloudBlob {
  top: string
  w: number
  h: number
  dur: number
  delay: number
  alpha: number
}

function cloudConfig(condition: Condition, isDay: boolean): CloudBlob[] | null {
  const mul = isDay ? 1 : 0.42
  switch (condition) {
    case 'cloudy':
      return [
        { top: '9%', w: 540, h: 175, dur: 132, delay: -18, alpha: 0.34 * mul },
        { top: '22%', w: 400, h: 130, dur: 158, delay: -92, alpha: 0.24 * mul },
        { top: '5%', w: 320, h: 110, dur: 112, delay: -55, alpha: 0.18 * mul },
      ]
    case 'overcast':
      return [
        { top: '8%', w: 580, h: 185, dur: 118, delay: -28, alpha: 0.4 * mul },
        { top: '20%', w: 460, h: 150, dur: 148, delay: -102, alpha: 0.3 * mul },
        { top: '14%', w: 350, h: 120, dur: 96, delay: -68, alpha: 0.26 * mul },
      ]
    case 'rain':
      return [
        { top: '8%', w: 550, h: 165, dur: 126, delay: -42, alpha: 0.22 * mul },
        { top: '20%', w: 420, h: 140, dur: 152, delay: -112, alpha: 0.15 * mul },
      ]
    case 'heavy-rain':
      return [{ top: '8%', w: 580, h: 185, dur: 114, delay: -24, alpha: 0.17 * mul }]
    case 'snow':
      return [{ top: '10%', w: 520, h: 155, dur: 138, delay: -60, alpha: 0.26 * mul }]
    default:
      return null
  }
}

function blobColors(alpha: number, night: boolean): [string, string, string] {
  const c = (a: number) =>
    night ? `rgba(196, 210, 232, ${a.toFixed(3)})` : `rgba(255, 255, 255, ${a.toFixed(3)})`
  return [c(alpha), c(alpha * 0.78), c(alpha * 0.94)]
}

function CloudLayers({ condition, isDay }: { condition: Condition; isDay: boolean }) {
  const blobs = cloudConfig(condition, isDay)
  if (!blobs) return null
  return (
    <div className="cloud-layers">
      {blobs.map((b, i) => {
        const [c1, c2, c3] = blobColors(b.alpha, !isDay)
        return (
          <div
            key={i}
            className="cloud-blob"
            style={
              {
                top: b.top,
                width: b.w,
                height: b.h,
                backgroundImage: `radial-gradient(38% 62% at 32% 58%, ${c1} 0%, transparent 72%), radial-gradient(46% 60% at 56% 42%, ${c2} 0%, transparent 72%), radial-gradient(30% 55% at 74% 62%, ${c3} 0%, transparent 72%)`,
                animationDuration: `${b.dur}s`,
                animationDelay: `${b.delay}s`,
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

function Celestial({ condition, isDay }: { condition: Condition; isDay: boolean }) {
  return (
    <div
      className={`celestial${isDay ? ' is-sun' : ' is-moon'}${condition === 'cloudy' ? ' is-dim' : ''}`}
    >
      <div className="celestial-core" />
      {isDay && <div className="celestial-rays" />}
    </div>
  )
}

function Lightning({ enabled }: { enabled: boolean }) {
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(() => {
        setFlash(true)
        window.setTimeout(() => setFlash(false), 130)
        schedule()
      }, 4000 + Math.random() * 7000)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [enabled])
  if (!enabled) return null
  return <div className={`lightning${flash ? ' on' : ''}`} />
}

function FogBanks() {
  return (
    <div className="fog-layer">
      <div
        className="fog-band"
        style={{ top: '60%', '--fa': 0.5, '--fd': '16s' } as CSSProperties}
      />
      <div
        className="fog-band"
        style={{ top: '72%', '--fa': 0.36, '--fd': '23s' } as CSSProperties}
      />
      <div
        className="fog-band"
        style={{ top: '83%', '--fa': 0.24, '--fd': '30s' } as CSSProperties}
      />
      <div className="fog-veil" />
    </div>
  )
}

interface Props {
  condition: Condition
  isDay: boolean
  reducedMotion: boolean
}

export default function WeatherScape({ condition, isDay, reducedMotion }: Props) {
  const clouds = cloudConfig(condition, isDay)
  const showCelestial = condition === 'clear' || condition === 'cloudy'
  const showSheets = condition === 'rain' || condition === 'heavy-rain'
  const showFog = condition === 'fog'

  return (
    <div className="weatherscape">
      {showCelestial && <Celestial condition={condition} isDay={isDay} />}
      {clouds && <CloudLayers condition={condition} isDay={isDay} />}
      {showSheets && <div className="rain-sheets" />}
      {condition === 'heavy-rain' && <Lightning enabled={!reducedMotion} />}
      {showFog && <FogBanks />}
    </div>
  )
}
