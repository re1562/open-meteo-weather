import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { City } from '../types'
import { useWeatherStore } from '../store/weatherStore'

export default function SearchPalette() {
  const open = useWeatherStore((s) => s.isSearchOpen)
  const state = useWeatherStore((s) => s.searchState)
  const results = useWeatherStore((s) => s.searchResults)
  const searchError = useWeatherStore((s) => s.searchError)
  const searchCity = useWeatherStore((s) => s.searchCity)
  const clearSearch = useWeatherStore((s) => s.clearSearch)
  const switchCity = useWeatherStore((s) => s.switchCity)
  const setSearchOpen = useWeatherStore((s) => s.setSearchOpen)

  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const itemRefs = useRef<Array<HTMLLIElement | null>>([])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      clearSearch()
      const id = setTimeout(() => inputRef.current?.focus(), 40)
      return () => clearTimeout(id)
    }
  }, [open, clearSearch])

  useEffect(() => {
    const id = setTimeout(() => {
      if (query.trim()) void searchCity(query)
    }, 300)
    return () => clearTimeout(id)
  }, [query, searchCity])

  useEffect(() => {
    setActive(0)
  }, [results])

  if (!open) return null

  const select = (city: City) => {
    setSearchOpen(false)
    void switchCity(city)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchOpen(false)
      return
    }
    if (state !== 'result' || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const c = results[active]
      if (c) select(c)
    }
  }

  return (
    <div className="search-overlay" onClick={() => setSearchOpen(false)}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            className="search-input"
            placeholder="搜索城市（中文 / 英文 / 拼音）"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <kbd>esc</kbd>
        </div>
        <div className="search-body">
          {state === 'loading' && (
            <ul className="search-list">
              {Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="search-item">
                  <div className="skeleton-line" style={{ width: `${55 + i * 8}%` }} />
                </li>
              ))}
            </ul>
          )}
          {state === 'result' && (
            <ul className="search-list">
              {results.map((c, i) => (
                <li
                  key={c.cityId}
                  ref={(el) => {
                    itemRefs.current[i] = el
                  }}
                  className={`search-item${i === active ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => select(c)}
                >
                  <div className="search-item-main">
                    <span className="search-item-name">{c.name}</span>
                    <span className="search-item-sub">
                      {c.admin}
                      {c.country ? ` · ${c.country}` : ''}
                    </span>
                  </div>
                  <span className="search-item-go">↵</span>
                </li>
              ))}
            </ul>
          )}
          {state === 'empty' && (
            <div className="search-status">未找到匹配城市，请尝试其他关键词</div>
          )}
          {state === 'error' && (
            <div className="search-status">
              <p>{searchError}</p>
              <button className="search-retry" onClick={() => void searchCity(query)}>
                重试
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
