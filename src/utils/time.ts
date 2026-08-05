const formatterCache = new Map<string, Intl.DateTimeFormat>()

export function getFormatter(
  timezone: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${timezone}::${JSON.stringify(options)}`
  let formatter = formatterCache.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('zh-CN', { ...options, timeZone: timezone })
    formatterCache.set(key, formatter)
  }
  return formatter
}

export function dayOffset(iso: string, timezone: string): number {
  const today = new Date()
  const target = new Date(iso)
  const fmt = getFormatter(timezone, { year: 'numeric', month: '2-digit', day: '2-digit' })
  const a = Date.parse(fmt.format(today))
  const b = Date.parse(fmt.format(target))
  return Math.round((b - a) / 86400000)
}

export function dayLabel(iso: string, timezone: string): string {
  const offset = dayOffset(iso, timezone)
  if (offset === 0) return '今天'
  if (offset === 1) return '明天'
  if (offset === 2) return '后天'
  if (offset === -1) return '昨天'
  return getFormatter(timezone, { month: 'numeric', day: 'numeric' }).format(new Date(iso))
}

export function formatHourLabel(iso: string, timezone: string): string {
  return getFormatter(timezone, { hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(iso),
  )
}

export function formatFullLabel(iso: string, timezone: string): string {
  return `${dayLabel(iso, timezone)} ${formatHourLabel(iso, timezone)}`
}

export function formatAxisLabel(iso: string, timezone: string): string {
  const hour = getFormatter(timezone, { hour: '2-digit', hour12: false }).format(new Date(iso))
  const isMidnight = hour === '00'
  if (isMidnight) return dayLabel(iso, timezone)
  if (Number(hour) % 6 === 0) return hour
  return ''
}

export function formatUpdateTime(ts: number, timezone: string): string {
  return getFormatter(timezone, {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ts))
}

export function hourOf(iso: string, timezone: string): number {
  return Number(getFormatter(timezone, { hour: '2-digit', hour12: false }).format(new Date(iso)))
}
