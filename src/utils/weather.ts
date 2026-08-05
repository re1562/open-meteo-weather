import type { Condition } from '../types'

export const CONDITION_PHRASES: Record<Condition, string> = {
  clear: '晴',
  cloudy: '多云',
  overcast: '阴',
  rain: '小雨',
  'heavy-rain': '大雨',
  snow: '雪',
  fog: '雾',
  wind: '大风',
  sandstorm: '沙尘',
}

const DIRECTIONS = [
  '北',
  '东北',
  '东',
  '东南',
  '南',
  '西南',
  '西',
  '西北',
]

export function windDirectionText(deg: number): string {
  const i = Math.round(((deg % 360) + 360) % 360 / 45) % 8
  return `${DIRECTIONS[i]}风`
}

export function windDirectionFull(deg: number): string {
  return `${windDirectionText(deg)} ${Math.round(((deg % 360) + 360) % 360)}°`
}
