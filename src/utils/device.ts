export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export function particleBudget(base = 100): number {
  const hc = navigator.hardwareConcurrency
  const cores = hc && hc > 0 ? hc : 4
  const count = Math.round((base * Math.min(cores, 8)) / 8)
  return Math.max(40, Math.min(160, count))
}
