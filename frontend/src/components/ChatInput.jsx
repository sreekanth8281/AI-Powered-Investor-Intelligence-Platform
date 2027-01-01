import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('')
  const canSend = text.trim() && !disabled

  function submit(event) {
    event.preventDefault()
    if (!canSend) return
    onSend(text)
    setText('')
  }

  function onKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event)
  }

  return (
    <form onSubmit={submit} className="px-4 pb-4">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-slate-700 bg-slate-900 p-2 focus-within:border-sky-500">
        <textarea
          rows={2}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask about a company's financial report…"
          aria-label="Your question"
          className="flex-1 resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send question"
          className="rounded-xl bg-sky-600 p-2.5 text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
    </form>
  )
}