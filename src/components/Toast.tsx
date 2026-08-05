import { useWeatherStore } from '../store/weatherStore'

export default function Toast() {
  const toasts = useWeatherStore((s) => s.toasts)
  const dismiss = useWeatherStore((s) => s.dismissToast)

  return (
    <div className="toast-wrap" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={`toast ${t.kind}`} onClick={() => dismiss(t.id)}>
          {t.message}
        </button>
      ))}
    </div>
  )
}
