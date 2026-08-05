import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useWeatherStore } from '../../store/weatherStore'
import { echarts } from '../../lib/echarts'
import type { ECharts } from '../../lib/echarts'
import { buildRiverOption } from './chartOption'
import { formatFullLabel } from '../../utils/time'

export default function TimelineRiver() {
  const hourlyData = useWeatherStore((s) => s.hourlyData)
  const unit = useWeatherStore((s) => s.unit)
  const tz = useWeatherStore((s) => s.currentCity?.timezone ?? 'Asia/Shanghai')
  const selectedTimeIndex = useWeatherStore((s) => s.selectedTimeIndex)
  const setSelectedTime = useWeatherStore((s) => s.setSelectedTime)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<ECharts | null>(null)
  const lineRef = useRef<HTMLDivElement | null>(null)
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  const gridRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null)
  const selectedRef = useRef(0)
  const draggingRef = useRef(false)
  const lastCommitRef = useRef(0)
  const tzRef = useRef(tz)
  const hourlyRef = useRef(hourlyData)
  hourlyRef.current = hourlyData
  tzRef.current = tz
  selectedRef.current = selectedTimeIndex

  const option = useMemo(
    () => (hourlyData.length ? buildRiverOption(hourlyData, unit, tz) : null),
    [hourlyData, unit, tz],
  )

  const moveCursor = useCallback((index: number) => {
    const chart = chartRef.current
    const grid = gridRef.current
    if (!chart || !grid) return
    const px = chart.convertToPixel({ gridIndex: 0 }, [index, 0])[0]
    if (lineRef.current) lineRef.current.style.left = `${px}px`
    if (bubbleRef.current) {
      bubbleRef.current.style.left = `${px}px`
      const t = hourlyRef.current[index]?.time
      bubbleRef.current.textContent =
        index === 0 ? '现在' : t ? formatFullLabel(t, tzRef.current) : '--'
    }
  }, [])

  const layoutCursor = useCallback(() => {
    const chart = chartRef.current
    if (!chart) return
    try {
      const gridModel = (chart as any).getModel()?.getComponent('grid')
      if (!gridModel) return
      const rect = gridModel.coordinateSystem.getRect() as {
        x: number
        y: number
        width: number
        height: number
      }
      gridRef.current = rect
      if (lineRef.current) {
        lineRef.current.style.top = `${rect.y}px`
        lineRef.current.style.height = `${rect.height}px`
      }
      if (bubbleRef.current) bubbleRef.current.style.top = `${rect.y - 9}px`
      moveCursor(selectedRef.current)
    } catch {
      // chart not ready yet
    }
  }, [moveCursor])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const chart = echarts.init(el)
    chartRef.current = chart
    const ro = new ResizeObserver(() => {
      try {
        chart.resize()
        layoutCursor()
      } catch {
        // ignore resize during teardown
      }
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [layoutCursor])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !option) return
    try {
      chart.setOption(option)
      layoutCursor()
    } catch {
      // ignore transient chart errors
    }
  }, [option, layoutCursor])

  useEffect(() => {
    moveCursor(selectedTimeIndex)
  }, [selectedTimeIndex, moveCursor])

  useEffect(() => {
    const chart = chartRef.current
    const container = containerRef.current
    if (!chart || !container) return
    const zr = chart.getZr()

    const indexFromEvent = (e: any): number => {
      const native = (e.event ?? e) as any
      const x = e.offsetX ?? native.offsetX ?? 0
      const y = e.offsetY ?? native.offsetY ?? 0
      const grid = gridRef.current
      if (!grid) return selectedRef.current
      if (x < grid.x || x > grid.x + grid.width) return selectedRef.current
      const out = chart.convertFromPixel({ gridIndex: 0 }, [x, y])
      const idx = Math.round(out[0] as number)
      const max = hourlyRef.current.length - 1
      return Math.max(0, Math.min(max, idx))
    }

    const commit = (index: number, force: boolean) => {
      moveCursor(index)
      const now = performance.now()
      if (force || now - lastCommitRef.current > 40) {
        lastCommitRef.current = now
        setSelectedTime(index)
      }
    }

    const onDown = (e: any) => {
      draggingRef.current = true
      commit(indexFromEvent(e), true)
    }
    const onMove = (e: any) => {
      if (!draggingRef.current) return
      commit(indexFromEvent(e), false)
    }
    const onUp = () => {
      draggingRef.current = false
    }
    const onDbl = () => {
      commit(0, true)
    }

    zr.on('mousedown', onDown)
    zr.on('mousemove', onMove)
    zr.on('mouseup', onUp)
    zr.on('globalout', onUp)
    zr.on('touchstart', onDown)
    zr.on('touchmove', onMove)
    zr.on('touchend', onUp)
    zr.on('touchcancel', onUp)
    zr.on('dblclick', onDbl)
    return () => {
      zr.off('mousedown', onDown)
      zr.off('mousemove', onMove)
      zr.off('mouseup', onUp)
      zr.off('globalout', onUp)
      zr.off('touchstart', onDown)
      zr.off('touchmove', onMove)
      zr.off('touchend', onUp)
      zr.off('touchcancel', onUp)
      zr.off('dblclick', onDbl)
    }
  }, [moveCursor, setSelectedTime])

  if (!hourlyData.length) {
    return (
      <section className="river">
        <div className="river-head">
          <span className="river-title">未来 24 小时 · 拖动时间轴预览</span>
        </div>
        <div className="river-wrap">
          <div className="river-chart" ref={containerRef} />
          <div className="river-skeleton" />
          <div className="river-cursor-layer">
            <div ref={lineRef} className="river-cursor" />
            <div ref={bubbleRef} className="river-cursor-bubble" />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="river">
      <div className="river-head">
        <span className="river-title">未来 24 小时 · 拖动时间轴预览</span>
        <span className="river-hint">拖动游标 / 双击回到现在</span>
      </div>
      <div className="river-wrap">
        <div className="river-chart" ref={containerRef} />
        <div className="river-cursor-layer">
          <div ref={lineRef} className="river-cursor" />
          <div ref={bubbleRef} className="river-cursor-bubble" />
        </div>
      </div>
      <div className="river-legend">
        <span>
          <i className="river-dot" style={{ background: '#ffd479' }} />
          温度
        </span>
        <span>
          <i className="river-dot" style={{ background: 'rgba(96,168,255,0.8)' }} />
          降雨
        </span>
        <span>
          <i className="river-band" />
          风速
        </span>
        <span>
          <i className="river-fog" />
          湿度
        </span>
      </div>
    </section>
  )
}
