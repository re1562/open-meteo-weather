import type { Condition } from '../types'

export function mapWmoCode(code: number): Condition {
  if (code === 0) return 'clear'
  if (code === 1 || code === 2) return 'cloudy'
  if (code === 3) return 'overcast'
  if (code === 45 || code === 48) return 'fog'
  if ([51, 53, 55, 56, 57, 61, 63, 80, 81].includes(code)) return 'rain'
  if ([65, 66, 67, 82, 95, 96, 99].includes(code)) return 'heavy-rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow'
  return 'cloudy'
}
