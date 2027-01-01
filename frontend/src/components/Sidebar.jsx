import { ChartCandlestick, SquarePen, X } from 'lucide-react'
import Filters from './Filters.jsx'

export default function Sidebar({ open, onClose, onNewChat, filters, onFiltersChange, documents }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-10 bg-black/60 md:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-20 flex w-72 flex-col gap-6 overflow-y-auto border-r border-slate-800 bg-[#0d1424] p-4 transition-transform md:visible md:static md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 p-2 text-white">
            <ChartCandlestick size={22} />
          </span>
          <div className="flex-1">
            <h1 className="text-sm font-semibold text-white">Investor Intelligence</h1>
            <p className="text-xs text-slate-500">AI research platform</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 md:hidden" aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 py-2 text-sm font-medium transition hover:border-sky-500 hover:bg-slate-800"
        >
          <SquarePen size={16} /> New chat
        </button>

        <Filters filters={filters} onChange={onFiltersChange} {...documents} />

        <p className="mt-auto text-xs leading-relaxed text-slate-500">
          Answers are AI-generated. Check figures against the cited sources. Not investment advice.
        </p>
      </aside>
    </>
  )
}