import { CircleAlert, RotateCcw } from 'lucide-react'

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div role="alert" className="rise flex items-start gap-3 rounded-xl border border-rose-900 bg-rose-950/40 p-3 text-sm text-rose-200">
      <CircleAlert size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onRetry} className="flex shrink-0 items-center gap-1 underline">
        <RotateCcw size={14} /> Retry
      </button>
    </div>
  )
}