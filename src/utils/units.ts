import type { UnitSystem } from '../types'

export function convertTemp(celsius: number, unit: UnitSystem): number {
  return unit === 'imperial' ? celsius * 9 / 5 + 32 : celsius
}

export function convertWind(kmh: number, unit: UnitSystem): number {
  return unit === 'imperial' ? kmh * 0.621371 : kmh
}

export function convertPrecip(mm: number, unit: UnitSystem): number {
  return unit === 'imperial' ? mm * 0.0393701 : mm
}

export function convertVisibility(km: number, unit: UnitSystem): number {
  return unit === 'imperial' ? km * 0.621371 : km
}

export function convertPressure(hpa: number, unit: UnitSystem): number {
  return unit === 'imperial' ? hpa * 0.02953 : hpa
}

export function fmtTemp(value: number): string {
  return `${Math.round(value)}°`
}

export function fmtNumber(value: number, decimals = 1): string {
  if (value == null || Number.isNaN(value)) return '--'
  const v = Math.round(value * 10 ** decimals) / 10 ** decimals
  return Number.isInteger(v) ? String(v) : v.toFixed(decimals)
}

export function fmtWind(value: number, unit: UnitSystem): string {
  return `${fmtNumber(convertWind(value, unit))} ${unit === 'imperial' ? 'mph' : 'km/h'}`
}

export function fmtTempUnit(unit: UnitSystem): string {
  return unit === 'imperial' ? '°F' : '°C'
}

export function fmtPressure(value: number, unit: UnitSystem): string {
  return `${fmtNumber(convertPressure(value, unit), 1)} ${unit === 'imperial' ? 'inHg' : 'hPa'}`
}

export function fmtVisibility(value: number, unit: UnitSystem): string {
  return `${fmtNumber(convertVisibility(value, unit), 1)} ${unit === 'imperial' ? 'mi' : 'km'}`
}

export function fmtPrecip(value: number, unit: UnitSystem): string {
  return `${fmtNumber(convertPrecip(value, unit), 2)} ${unit === 'imperial' ? 'in' : 'mm'}`
}
