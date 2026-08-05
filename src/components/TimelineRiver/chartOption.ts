import type { EChartsCoreOption } from '../../lib/echarts'
import { echarts } from '../../lib/echarts'
import type { HourlyPoint, UnitSystem } from '../../types'
import { convertTemp, convertWind } from '../../utils/units'
import { formatAxisLabel, formatFullLabel } from '../../utils/time'
import { CONDITION_PHRASES } from '../../utils/weather'

const WIND_CENTER = 72

function withAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function catmullRom(values: number[], subs: number): number[] {
  const out: number[] = []
  const n = values.length
  for (let i = 0; i < n - 1; i++) {
    const p0 = values[i - 1] ?? values[i]
    const p1 = values[i]
    const p2 = values[i + 1]
    const p3 = values[i + 2] ?? p2
    for (let s = 0; s < subs; s++) {
      const t = s / subs
      const t2 = t * t
      const t3 = t2 * t
      out.push(
        0.5 *
          (2 * p1 +
            (-p0 + p2) * t +
            (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
            (-p0 + 3 * p1 - 3 * p2 + p3) * t3),
      )
    }
  }
  out.push(values[n - 1])
  return out
}

export function buildRiverOption(
  points: HourlyPoint[],
  unit: UnitSystem,
  tz: string,
): EChartsCoreOption {
  const n = points.length
  const temps = points.map((p) => convertTemp(p.temperature, unit))
  const rainProb = points.map((p) => p.precipProbability)
  const rainMm = points.map((p) => p.precipitation)
  const wind = points.map((p) => Math.min(p.windSpeed, 60))
  const hum = points.map((p) => p.humidity)

  const minT = Math.min(...temps)
  const maxT = Math.max(...temps)
  const meanT = temps.reduce((a, b) => a + b, 0) / temps.length
  const lineColor =
    meanT < 10 ? '#6db3ff' : meanT < 20 ? '#ffd479' : meanT < 28 ? '#ff9d5c' : '#ff7a5c'

  const smooth = catmullRom(wind, 3)
  const segCount = smooth.length
  const xs = smooth.map((_, i) => (i / (segCount - 1)) * (n - 1))
  const bandTop = smooth.map((v) => WIND_CENTER + v / 2)
  const bandBot = smooth.map((v) => WIND_CENTER - v / 2)
  const bandData = Array.from({ length: n - 1 }, (_, i) => {
    const s0 = i * 3
    const s1 = (i + 1) * 3
    const pts: Array<[number, number]> = []
    for (let s = s0; s <= s1; s++) pts.push([xs[s], bandTop[s]])
    for (let s = s1; s >= s0; s--) pts.push([xs[s], bandBot[s]])
    return { value: [i, 0], pts }
  })

  const renderHumidity = (_params: unknown, api: any) => {
    const i = api.value(0) as number
    const h = hum[i] ?? 0
    const x = api.coord([i, 0])[0]
    const width = api.size([1, 0])[0]
    const yTop = api.coord([i, h / 2])[1]
    const yBot = api.coord([i, 0])[1]
    return {
      type: 'rect',
      shape: { x: x - width / 2, y: yTop, width, height: Math.max(0, yBot - yTop) },
      style: { fill: `rgba(240,246,255,${(0.07 + (h / 100) * 0.13).toFixed(3)})` },
    }
  }

  const renderRain = (_params: unknown, api: any) => {
    const i = api.value(0) as number
    const prob = rainProb[i] ?? 0
    const mm = rainMm[i] ?? 0
    const x = api.coord([i, 0])[0]
    const width = api.size([1, 0])[0] * 0.5
    const yTop = api.coord([i, prob / 2])[1]
    const yBot = api.coord([i, 0])[1]
    const depth = Math.min(1, mm / 5)
    return {
      type: 'rect',
      shape: { x: x - width / 2, y: yTop, width, height: Math.max(0, yBot - yTop) },
      style: { fill: `rgba(96,168,255,${(0.16 + depth * 0.42).toFixed(3)})` },
    }
  }

  const renderWind = (params: any, api: any) => {
    const item = bandData[params.dataIndex]
    if (!item) return undefined
    return {
      type: 'polygon',
      shape: { points: item.pts.map(([ix, v]) => api.coord([ix, v])) },
      style: { fill: 'rgba(255,255,255,0.18)' },
    }
  }

  return {
    animationDuration: 450,
    grid: { left: 56, right: 16, top: 24, bottom: 34 },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color: 'rgba(255,255,255,0.55)', width: 1 },
      },
      backgroundColor: 'rgba(8,14,30,0.86)',
      borderColor: 'rgba(255,255,255,0.16)',
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: '#fff', fontSize: 12 },
      extraCssText: 'border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,0.35);backdrop-filter:blur(8px);',
      formatter: (params: any[]) => {
        const p = points[params[0].dataIndex]
        return [
          `<div style="font-weight:600;margin-bottom:4px">${formatFullLabel(p.time, tz)}</div>`,
          `<div>${Math.round(convertTemp(p.temperature, unit))}° · ${CONDITION_PHRASES[p.condition]}</div>`,
          `<div style="opacity:.75">降雨概率 ${p.precipProbability}% · ${p.precipitation.toFixed(1)}mm</div>`,
          `<div style="opacity:.75">风速 ${Math.round(convertWind(p.windSpeed, unit))} ${unit === 'imperial' ? 'mph' : 'km/h'} · 湿度 ${p.humidity}%</div>`,
        ].join('')
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: points.map((p) => p.time),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
      axisTick: { show: false },
      axisLabel: {
        color: 'rgba(255,255,255,0.55)',
        fontSize: 11,
        margin: 10,
        formatter: (_value: string, _index: number) => formatAxisLabel(_value, tz),
      },
    },
    yAxis: [
      {
        type: 'value',
        min: Math.floor(minT - 3),
        max: Math.ceil(maxT + 3),
        name: unit === 'imperial' ? '°F' : '°C',
        nameTextStyle: { color: 'rgba(255,255,255,0.4)', align: 'left' },
        nameGap: 12,
        axisLabel: {
          color: 'rgba(255,255,255,0.5)',
          fontSize: 11,
          formatter: (v: number) => Math.round(v).toString(),
        },
        splitLine: {
          lineStyle: { color: 'rgba(255,255,255,0.09)', type: 'dashed' },
        },
      },
      { type: 'value', min: 0, max: 110, show: false, splitNumber: 5 },
    ],
    series: [
      {
        name: '湿度雾层',
        type: 'custom',
        coordinateSystem: 'cartesian2d',
        xAxisIndex: 0,
        yAxisIndex: 1,
        silent: true,
        z: 1,
        data: hum.map((v, i) => [i, v / 2]),
        renderItem: renderHumidity,
      },
      {
        name: '降雨',
        type: 'custom',
        coordinateSystem: 'cartesian2d',
        xAxisIndex: 0,
        yAxisIndex: 1,
        silent: true,
        z: 2,
        data: rainProb.map((v, i) => [i, v / 2]),
        renderItem: renderRain,
      },
      {
        name: '风速',
        type: 'custom',
        coordinateSystem: 'cartesian2d',
        xAxisIndex: 0,
        yAxisIndex: 1,
        silent: true,
        z: 3,
        data: bandData,
        renderItem: renderWind,
      },
      {
        name: '温度',
        type: 'line',
        data: temps,
        smooth: 0.6,
        symbol: 'none',
        yAxisIndex: 0,
        z: 5,
        lineStyle: {
          width: 3,
          color: lineColor,
          shadowBlur: 14,
          shadowColor: lineColor + '66',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: withAlpha(lineColor, 0.4) },
            { offset: 1, color: withAlpha(lineColor, 0.02) },
          ]),
        },
      },
    ],
  }
}
