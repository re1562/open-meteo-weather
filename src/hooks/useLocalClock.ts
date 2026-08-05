import { useEffect, useState } from 'react'
import { getFormatter } from '../utils/time'

export function useLocalClock(timezone: string, intervalMs = 1000): string {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  const formatter = getFormatter(timezone, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  return formatter.format(now)
}
