import { useState } from 'react'
import { ChevronDown, FileText } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function SourceItem({ source, number }) {
  const [open, setOpen] = useState(false)

  return (
    <li className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950/50">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-800/60"
      >
        <span className="font-mono text-xs text-sky-400">[{number}]</span>
        <FileText size={14} className="shrink-0 text-slate-500" />
        <span className="min-w-0 flex-1 truncate text-xs">
          {source.company} · FY {source.year} · {source.source_file}
        </span>
        <ChevronDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="rise border-t border-slate-800 px-3 py-3">
          <div className="markdown text-xs text-slate-300">
            <Markdown remarkPlugins={[remarkGfm]}>{source.text}</Markdown>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            Chunk {source.chunk_id} · RRF score {source.rrf_score}
          </p>
        </div>
      )}
    </li>
  )
}

export default function SourceList({ sources }) {
  return (
    <div className="mt-4 border-t border-slate-800 pt-3">
      <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Retrieved sources</h3>
      <ul className="space-y-1.5">
        {sources.map((source, index) => (
          <SourceItem key={source.chunk_id} source={source} number={index + 1} />
        ))}
      </ul>
    </div>
  )
}