import type { City, CurrentWeather, HourlyPoint, WeatherData } from '../types'
import { mapWmoCode } from '../utils/wmo'

interface GeoCity {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
  timezone?: string
}

export async function searchCities(keyword: string): Promise<City[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    keyword,
  )}&count=8&language=zh&format=json`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`搜索服务异常 (HTTP ${res.status})`)
  const json = (await res.json()) as { results?: GeoCity[] }
  const results = json.results ?? []
  return results.map((r) => ({
    cityId: String(r.id),
    name: r.name,
    admin: r.admin1 ?? '',
    country: r.country ?? '',
    lat: r.latitude,
    lon: r.longitude,
    timezone: r.timezone ?? 'Asia/Shanghai',
  }))
}

export async function fetchWeather(city: City): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: city.lat.toFixed(4),
    longitude: city.lon.toFixed(4),
    timezone: city.timezone,
    forecast_days: '3',
    hourly:
      'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,precipitation_probability,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index,visibility,is_day',
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m',
    daily: 'sunrise,sunset',
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`)
  if (!res.ok) throw new Error(`获取天气失败 (HTTP ${res.status})`)

  type AnyRecord = Record<string, unknown> & {
    time: string[]
    [k: string]: unknown
  }
  const json = (await res.json()) as {
    hourly: AnyRecord
    current?: Record<string, unknown> & { time: string }
    daily?: { sunrise?: string[]; sunset?: string[] }
  }

  const h = json.hourly
  const times = h.time
  const num = (key: string, i: number): number => (h[key] as number[])[i]
  const hourly: HourlyPoint[] = times.map((t, i) => ({
    time: t,
    temperature: num('temperature_2m', i),
    feelsLike: num('apparent_temperature', i),
    windSpeed: num('wind_speed_10m', i),
    windDirection: num('wind_direction_10m', i),
    precipitation: num('precipitation', i),
    precipProbability: num('precipitation_probability', i),
    humidity: num('relative_humidity_2m', i),
    pressure: num('surface_pressure', i),
    uvIndex: num('uv_index', i),
    visibility: (h.visibility as number[])[i] != null ? (h.visibility as number[])[i] / 1000 : 10,
    condition: mapWmoCode(num('weather_code', i)),
    isDay: (h.is_day as number[])[i] === 1,
  }))

  const currentTime = json.current?.time ?? times[0]
  const hourPrefix = currentTime.slice(0, 13)
  let start = hourly.findIndex((p) => p.time.startsWith(hourPrefix))
  if (start < 0) start = 0
  const sliced = hourly.slice(start, start + 48)

  const c = json.current
  const current: CurrentWeather = {
    time: currentTime,
    temperature: c?.temperature_2m as number,
    feelsLike: c?.apparent_temperature as number,
    condition: mapWmoCode(c?.weather_code as number),
    pressure: c?.surface_pressure as number,
    humidity: c?.relative_humidity_2m as number,
    windSpeed: c?.wind_speed_10m as number,
    windDirection: c?.wind_direction_10m as number,
    precipitation: c?.precipitation as number,
    uvIndex: sliced[0]?.uvIndex ?? 0,
    visibility: sliced[0]?.visibility ?? 10,
    sunrise: json.daily?.sunrise?.[0] ?? '--:--',
    sunset: json.daily?.sunset?.[0] ?? '--:--',
    isDay: sliced[0]?.isDay ?? true,
  }

  return { city, fetchedAt: Date.now(), current, hourly: sliced }
}
