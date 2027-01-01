import { ArrowUpRight } from 'lucide-react'

const EXAMPLES = [
  { company: 'Apple', text: "What were Apple's total net sales?" },
  { company: 'Microsoft', text: "What was Microsoft's operating income?" },
  { company: 'Microsoft', text: "What are Microsoft's major business segments?" },
  { company: 'Apple', text: "What were Apple's operating expenses?" },
  { company: 'Tesla', text: "What risks does Tesla describe in its report?" },
]

export default function WelcomeScreen({ documents, status, onExample }) {
  const ingested = new Set(documents.map((d) => d.company.toLowerCase()))
  const examples = EXAMPLES.filter((e) => status !== 'ready' || ingested.has(e.company.toLowerCase())).slice(0, 4)

  return (
    <div className="rise m-auto w-full max-w-2xl py-8 text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-white">Research company filings</h2>
      <p className="mt-3 text-slate-400">Ask a question and get an answer with the source passages behind it.</p>

      <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
        {examples.map(({ text }) => (
          <button
            key={text}
            type="button"
            onClick={() => onExample(text)}
            className="group flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm transition hover:-translate-y-0.5 hover:border-sky-500/60"
          >
            {text}
            <ArrowUpRight size={16} className="shrink-0 text-slate-600 group-hover:text-sky-400" />
          </button>
        ))}
      </div>
    </div>
  )
}