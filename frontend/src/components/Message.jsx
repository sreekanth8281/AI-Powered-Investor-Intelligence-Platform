import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import SourceList from './SourceList.jsx'

export default function Message({ message }) {
  const { role, content, sources = [], company, year } = message

  if (role === 'user') {
    return (
      <div className="rise flex flex-col items-end gap-1">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-sky-700 px-4 py-2.5 text-sm text-white">
          {content}
        </p>
        {(company || year) && (
          <span className="text-xs text-slate-500">
            {[company, year && `FY ${year}`].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
    )
  }

  return (
    <article className="rise rounded-2xl border border-slate-800 bg-slate-900/50 p-4 text-sm">
      {content ? (
        <div className="markdown">
          <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
        </div>
      ) : (
        <p className="text-amber-300">
          {sources.length
            ? 'The model returned an empty answer. The retrieved passages are listed below.'
            : 'No matching passages were found. Try another company, year or wording.'}
        </p>
      )}
      {sources.length > 0 && <SourceList sources={sources} />}
    </article>
  )
}