export type Condition =
  | 'clear'
  | 'cloudy'
  | 'overcast'
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'fog'
  | 'wind'
  | 'sandstorm'

export interface City {
  cityId: string
  name: string
  admin: string
  country: string
  lat: number
  lon: number
  timezone: string
}

export interface CurrentWeather {
  time: string
  temperature: number
  feelsLike: number
  condition: Condition
  pressure: number
  humidity: number
  windSpeed: number
  windDirection: number
  precipitation: number
  uvIndex: number
  visibility: number
  sunrise: string
  sunset: string
  isDay: boolean
}

export interface HourlyPoint {
  time: string
  temperature: number
  feelsLike: number
  windSpeed: number
  windDirection: number
  precipitation: number
  precipProbability: number
  humidity: number
  pressure: number
  uvIndex: number
  visibility: number
  condition: Condition
  isDay: boolean
}

export interface WeatherData {
  city: City
  fetchedAt: number
  current: CurrentWeather
  hourly: HourlyPoint[]
}

export type SearchState = 'idle' | 'loading' | 'result' | 'empty' | 'error'
export type UnitSystem = 'metric' | 'imperial'
