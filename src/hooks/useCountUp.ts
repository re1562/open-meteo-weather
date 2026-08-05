import { useEffect, useRef, useState } from 'react'

export function useCountUp(value: number, duration = 600, enabled = true): number {
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!enabled) {
      setDisplay(value)
      displayRef.current = value
      return
    }
    const from = displayRef.current
    const to = value
    if (from === to) return
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const cur = from + (to - from) * eased
      displayRef.current = cur
      setDisplay(cur)
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [value, duration, enabled])

  return display
}
