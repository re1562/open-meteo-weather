import type { Condition } from '../types'

export interface GradientSpec {
  from: string
  to: string
  accent: string
}

export function getGradient(condition: Condition, isDay: boolean): GradientSpec {
  const night = !isDay
  switch (condition) {
    case 'clear':
      return night
        ? { from: '#0b1026', to: '#22304f', accent: '#8db4ff' }
        : { from: '#fdb813', to: '#ff6b35', accent: '#fff3d6' }
    case 'cloudy':
      return night
        ? { from: '#141d2b', to: '#2c3b4f', accent: '#9fb4cc' }
        : { from: '#8ca6db', to: '#5d7ea8', accent: '#eef4fb' }
    case 'overcast':
      return night
        ? { from: '#111722', to: '#2a3340', accent: '#8b98ab' }
        : { from: '#748aa8', to: '#536378', accent: '#d6dee8' }
    case 'rain':
      return night
        ? { from: '#0a1220', to: '#1b2d44', accent: '#5f86b8' }
        : { from: '#1c3f60', to: '#2f5d85', accent: '#a8c8e8' }
    case 'heavy-rain':
      return night
        ? { from: '#060a12', to: '#12233a', accent: '#3f6aa8' }
        : { from: '#13293d', to: '#1d3f5c', accent: '#8fb4d8' }
    case 'snow':
      return night
        ? { from: '#1b2330', to: '#3a4a5c', accent: '#e6f0fa' }
        : { from: '#e8eef2', to: '#c0ccd4', accent: '#ffffff' }
    case 'fog':
      return night
        ? { from: '#1a2029', to: '#333c46', accent: '#b8c2cc' }
        : { from: '#b8c2cc', to: '#8794a0', accent: '#e9edf0' }
    case 'wind':
      return night
        ? { from: '#131c28', to: '#284057', accent: '#8fd0e8' }
        : { from: '#7fb8d6', to: '#3f7d9e', accent: '#d8f2fb' }
    case 'sandstorm':
      return night
        ? { from: '#2e2610', to: '#4a3a1a', accent: '#e6c583' }
        : { from: '#d2a24c', to: '#b0692e', accent: '#f6e3bc' }
  }
}

export function temperatureTint(temp: number): string {
  if (temp <= 12) {
    const k = 1 - temp / 12
    return `rgba(90, 140, 255, ${(0.05 + k * 0.11).toFixed(3)})`
  }
  if (temp >= 26) {
    const k = Math.min(1, (temp - 26) / 10)
    return `rgba(255, 110, 50, ${(0.05 + k * 0.11).toFixed(3)})`
  }
  return 'transparent'
}
