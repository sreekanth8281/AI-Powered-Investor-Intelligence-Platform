const COMPANIES = ['Apple', 'Microsoft', 'Tesla']

const selectClass =
  'mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-sky-500'

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase()

export default function Filters({ filters, onChange, documents, status, error, reload }) {
  const ready = status === 'ready'
  const forCompany = (company) => documents.filter((d) => !company || sameName(d.company, company))
  const years = [...new Set(forCompany(filters.company).map((d) => d.year))].sort((a, b) => b - a)

  function changeCompany(company) {
    const keepYear = forCompany(company).some((d) => String(d.year) === filters.year)
    onChange({ company, year: keepYear ? filters.year : '' })
  }

  return (
    <div className="space-y-4">
      <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
        Company
        <select className={selectClass} value={filters.company} onChange={(e) => changeCompany(e.target.value)}>
          <option value="">All companies</option>
          {COMPANIES.map((name) => {
            const missing = ready && forCompany(name).length === 0
            return (
              <option key={name} value={name} disabled={missing}>
                {name}
                {missing ? ' (not ingested)' : ''}
              </option>
            )
          })}
        </select>
      </label>

      <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
        Financial year
        <select
          className={selectClass}
          value={filters.year}
          onChange={(e) => onChange({ ...filters, year: e.target.value })}
        >
          <option value="">All years</option>
          {years.map((year) => (
            <option key={year} value={String(year)}>
              FY {year}
            </option>
          ))}
        </select>
      </label>

      {status === 'loading' && <p className="text-xs text-slate-500">Loading documents…</p>}
      {ready && documents.length === 0 && (
        <p className="text-xs text-amber-400">No documents have been ingested yet.</p>
      )}
      {status === 'error' && (
        <div className="text-xs text-rose-300">
          <p>{error}</p>
          <button type="button" onClick={reload} className="mt-1 underline">
            Try again
          </button>
        </div>
      )}
    </div>
  )
}