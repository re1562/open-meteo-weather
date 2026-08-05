import { create } from 'zustand'
import type { City, CurrentWeather, HourlyPoint, SearchState, UnitSystem, WeatherData } from '../types'
import { fetchWeather, searchCities } from '../services/openMeteo'
import { CACHE_TTL, readCache, writeCache } from '../services/cache'

export const DEFAULT_CITY: City = {
  cityId: '1816670',
  name: '北京',
  admin: '北京市',
  country: '中国',
  lat: 39.9075,
  lon: 116.3972,
  timezone: 'Asia/Shanghai',
}

export interface Toast {
  id: number
  message: string
  kind: 'error' | 'info'
}

interface Settings {
  unit: UnitSystem
  lastCity?: City
}

const SETTINGS_KEY = 'qweather:settings'

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Settings
      if (parsed.unit) return parsed
    }
  } catch {
    // ignore
  }
  return { unit: 'metric' }
}

function saveSettings(patch: Partial<Settings>): void {
  try {
    const current = loadSettings()
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...patch }))
  } catch {
    // ignore
  }
}

let toastSeq = 1

interface SwitchOptions {
  force?: boolean
  silent?: boolean
}

interface WeatherStore {
  currentCity: City | null
  searchResults: City[]
  searchState: SearchState
  searchError: string | null

  currentWeather: CurrentWeather | null
  hourlyData: HourlyPoint[]
  weatherLoading: boolean
  weatherError: string | null

  selectedTimeIndex: number
  isSearchOpen: boolean
  unit: UnitSystem
  toasts: Toast[]

  searchCity: (keyword: string) => Promise<void>
  clearSearch: () => void
  switchCity: (city: City, opts?: SwitchOptions) => Promise<void>
  refreshWeather: () => Promise<void>
  setSelectedTime: (index: number) => void
  setSearchOpen: (open: boolean) => void
  setUnit: (unit: UnitSystem) => void
  pushToast: (message: string, kind?: 'error' | 'info') => void
  dismissToast: (id: number) => void
}

function applyWeather(data: WeatherData): void {
  useWeatherStore.setState({
    currentWeather: data.current,
    hourlyData: data.hourly,
    selectedTimeIndex: 0,
  })
}

export const useWeatherStore = create<WeatherStore>((set, get) => {
  const settings = loadSettings()
  return {
    currentCity: settings.lastCity ?? null,
    searchResults: [],
    searchState: 'idle',
    searchError: null,

    currentWeather: null,
    hourlyData: [],
    weatherLoading: false,
    weatherError: null,

    selectedTimeIndex: 0,
    isSearchOpen: false,
    unit: settings.unit,
    toasts: [],

    setSearchOpen: (open) => set({ isSearchOpen: open }),

    setUnit: (unit) => {
      set({ unit })
      saveSettings({ unit })
    },

    setSelectedTime: (index) => {
      const { hourlyData } = get()
      const max = Math.max(0, hourlyData.length - 1)
      set({ selectedTimeIndex: Math.max(0, Math.min(max, index)) })
    },

    pushToast: (message, kind = 'info') => {
      const id = toastSeq++
      set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }))
      setTimeout(() => get().dismissToast(id), 4200)
    },
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    clearSearch: () => set({ searchResults: [], searchState: 'idle', searchError: null }),

    searchCity: async (keyword) => {
      const q = keyword.trim()
      if (!q) {
        set({ searchResults: [], searchState: 'idle', searchError: null })
        return
      }
      set({ searchState: 'loading', searchError: null })
      try {
        const results = await searchCities(q)
        set({
          searchResults: results,
          searchState: results.length ? 'result' : 'empty',
        })
      } catch (err) {
        set({
          searchState: 'error',
          searchError: err instanceof Error ? err.message : '网络错误，请重试',
        })
      }
    },

    switchCity: async (city, opts: SwitchOptions = {}) => {
      const { force = false, silent = false } = opts
      const cacheKey = `weather:${city.cityId}`
      const cache = readCache<WeatherData>(cacheKey)
      const fresh = cache != null && Date.now() - cache.fetchedAt < CACHE_TTL

      if (!silent) set({ weatherLoading: true, weatherError: null })
      set({ currentCity: city, selectedTimeIndex: 0 })
      saveSettings({ lastCity: city })

      if (fresh && cache && !force) {
        applyWeather(cache.data)
        if (!silent) set({ weatherLoading: false })
        return
      }

      try {
        const data = cache && !force ? cache.data : await fetchWeather(city)
        writeCache(cacheKey, data)
        applyWeather(data)
        if (!silent) set({ weatherLoading: false })
      } catch (err) {
        if (cache) {
          applyWeather(cache.data)
          if (!silent) set({ weatherLoading: false })
          get().pushToast('网络异常，已展示缓存数据', 'error')
        } else {
          if (!silent) set({ weatherLoading: false })
          get().pushToast(
            err instanceof Error ? err.message : '获取天气失败，请检查网络后重试',
            'error',
          )
        }
      }
    },

    refreshWeather: async () => {
      const city = get().currentCity
      if (city) await get().switchCity(city, { force: true })
    },
  }
})
