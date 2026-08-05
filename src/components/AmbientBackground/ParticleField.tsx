import { useEffect, useRef } from 'react'
import type { Condition } from '../../types'
import { particleBudget } from '../../utils/device'

type Mode =
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'stars'
  | 'motes'
  | 'drift'
  | 'wind'
  | 'sand'
  | 'none'

function getMode(condition: Condition, isDay: boolean): Mode {
  switch (condition) {
    case 'rain':
      return 'rain'
    case 'heavy-rain':
      return 'heavy-rain'
    case 'snow':
      return 'snow'
    case 'clear':
      return isDay ? 'motes' : 'stars'
    case 'wind':
      return 'wind'
    case 'sandstorm':
      return 'sand'
    case 'fog':
    case 'cloudy':
    case 'overcast':
      return 'drift'
    default:
      return 'none'
  }
}

interface Particle {
  x: number
  y: number
  len: number
  size: number
  alpha: number
  phase: number
  speed: number
  sway: number
}

interface Star {
  x: number
  y: number
  base: number
  phase: number
  speed: number
}

interface Props {
  condition: Condition
  isDay: boolean
  windSpeed: number
  precipitation: number
  disabled: boolean
}

export default function ParticleField({
  condition,
  isDay,
  windSpeed,
  precipitation,
  disabled,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mode: Mode = disabled ? 'none' : getMode(condition, isDay)

    let raf = 0
    let particles: Particle[] = []
    let stars: Star[] = []
    let splashes: Array<{ x: number; life: number; max: number }> = []
    let meteor: { x: number; y: number; vx: number; vy: number; life: number } | null = null
    let nextMeteor = 3 + Math.random() * 5
    let w = 0
    let h = 0
    let last = performance.now()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawn = (p: Partial<Particle>): Particle => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 1,
      size: 1,
      alpha: 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 1,
      sway: 0,
      ...p,
    })

    const buildParticles = () => {
      const base = particleBudget(90)
      switch (mode) {
        case 'rain':
        case 'heavy-rain': {
          const factor = mode === 'heavy-rain' ? 1.5 : 1
          const density = 0.6 + Math.min(1, precipitation) * 0.8
          const count = Math.round(Math.min(150, base * factor * density))
          particles = Array.from({ length: count }, () =>
            spawn({
              len: 8 + Math.random() * 14,
              speed: (250 + Math.random() * 180) * (mode === 'heavy-rain' ? 1.6 : 1),
              alpha: 0.35 + Math.random() * 0.4,
            }),
          )
          break
        }
        case 'snow': {
          const count = Math.round(base * 0.7)
          particles = Array.from({ length: count }, () =>
            spawn({
              size: 1 + Math.random() * 1.8,
              speed: 22 + Math.random() * 50,
              sway: 0.4 + Math.random() * 0.8,
              alpha: 0.4 + Math.random() * 0.5,
            }),
          )
          break
        }
        case 'wind':
        case 'sand': {
          const count = Math.round(base * 0.8)
          particles = Array.from({ length: count }, () =>
            spawn({
              len: 20 + Math.random() * 60,
              speed: (mode === 'sand' ? 300 : 160) + windSpeed * 4 + Math.random() * 120,
              alpha: mode === 'sand' ? 0.28 : 0.18 + Math.random() * 0.22,
            }),
          )
          break
        }
        case 'motes': {
          const count = Math.round(base * 0.25)
          particles = Array.from({ length: count }, () =>
            spawn({
              size: 0.8 + Math.random() * 1.4,
              speed: 12 + Math.random() * 30,
              sway: 0.6 + Math.random() * 1.2,
              alpha: 0.14 + Math.random() * 0.34,
            }),
          )
          break
        }
        case 'drift': {
          const count = 10
          particles = Array.from({ length: count }, () =>
            spawn({
              size: 40 + Math.random() * 90,
              speed: 6 + Math.random() * 18,
              alpha: 0.03 + Math.random() * 0.04,
            }),
          )
          break
        }
        case 'stars': {
          const count = Math.round(Math.min(140, base))
          stars = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            base: 0.2 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            speed: 0.4 + Math.random() * 1.2,
          }))
          break
        }
        default:
          particles = []
          stars = []
      }
    }

    const draw = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)

      if (mode === 'stars') {
        if (!meteor && t > nextMeteor) {
          meteor = {
            x: w * 0.15 + Math.random() * w * 0.7,
            y: Math.random() * h * 0.35,
            vx: -(120 + Math.random() * 180),
            vy: 50 + Math.random() * 90,
            life: 0.85,
          }
          nextMeteor = t + 7 + Math.random() * 9
        }
        if (meteor) {
          meteor.x += meteor.vx * (dt / 1000)
          meteor.y += meteor.vy * (dt / 1000)
          meteor.life -= dt / 1000
          const tx = meteor.x - meteor.vx * 0.14
          const ty = meteor.y - meteor.vy * 0.14
          const g = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty)
          g.addColorStop(0, `rgba(255,255,255,${Math.max(0, meteor.life) * 0.95})`)
          g.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.globalAlpha = 1
          ctx.strokeStyle = g
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(meteor.x, meteor.y)
          ctx.lineTo(tx, ty)
          ctx.stroke()
          if (meteor.life <= 0) meteor = null
        }
        for (const s of stars) {
          const alpha = s.base * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase))
          ctx.globalAlpha = alpha
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(s.x, s.y, 1.6, 1.6)
        }
        ctx.globalAlpha = 1
      }

      for (const p of particles) {
        switch (mode) {
          case 'rain':
          case 'heavy-rain': {
            p.y += p.speed * (dt / 1000)
            p.x -= (12 + windSpeed * 1.5) * (dt / 1000)
            ctx.globalAlpha = p.alpha
            ctx.strokeStyle = '#a8ccff'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p.x - 3, p.y + p.len)
            ctx.stroke()
            if (p.y > h + 20) {
              if (splashes.length < 130) splashes.push({ x: p.x, life: 0.4, max: 0.4 })
              p.y = -20
              p.x = Math.random() * w
            }
            break
          }
          case 'snow': {
            p.y += p.speed * (dt / 1000)
            p.x += Math.sin(t * p.sway + p.phase) * 0.6
            ctx.globalAlpha = p.alpha
            ctx.fillStyle = '#ffffff'
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
            ctx.fill()
            if (p.y > h + 10) {
              p.y = -10
              p.x = Math.random() * w
            }
            break
          }
          case 'wind':
          case 'sand': {
            p.x += p.speed * (dt / 1000)
            ctx.globalAlpha = p.alpha
            ctx.strokeStyle = mode === 'sand' ? '#f2cf8a' : '#ffffff'
            ctx.lineWidth = mode === 'sand' ? 1.5 : 1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p.x - p.len, p.y)
            ctx.stroke()
            if (p.x > w + 80) {
              p.x = -80
              p.y = Math.random() * h
            }
            break
          }
          case 'motes': {
            p.y -= p.speed * (dt / 1000)
            p.x += Math.sin(t * p.sway + p.phase) * 0.4
            ctx.globalAlpha = p.alpha
            ctx.fillStyle = '#ffe9c4'
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
            ctx.fill()
            if (p.y < -10) {
              p.y = h + 10
              p.x = Math.random() * w
            }
            break
          }
          case 'drift': {
            p.x += p.speed * (dt / 1000)
            ctx.globalAlpha = p.alpha
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
            g.addColorStop(0, 'rgba(255,255,255,0.5)')
            g.addColorStop(1, 'rgba(255,255,255,0)')
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
            ctx.fill()
            if (p.x > w + p.size) {
              p.x = -p.size
              p.y = Math.random() * h
            }
            break
          }
          default:
            break
        }
      }

      if (mode === 'rain' || mode === 'heavy-rain') {
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i]
          s.life -= dt / 1000
          if (s.life <= 0) {
            splashes.splice(i, 1)
            continue
          }
          const p = 1 - s.life / s.max
          ctx.globalAlpha = (1 - p) * 0.38
          ctx.strokeStyle = '#c9e0ff'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.ellipse(s.x, h - 4, 2 + p * 8, 0.8 + p * 2.2, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1

      if (!document.hidden && mode !== 'none') {
        raf = requestAnimationFrame(draw)
      }
    }

    buildParticles()
    raf = requestAnimationFrame(draw)

    const onVisibility = () => {
      if (!document.hidden && mode !== 'none') {
        cancelAnimationFrame(raf)
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [condition, isDay, windSpeed, precipitation, disabled])

  return <canvas ref={canvasRef} className="ambient-canvas" />
}
