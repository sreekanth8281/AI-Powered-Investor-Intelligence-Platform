import { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import ChatWindow from './components/ChatWindow.jsx'
import ChatInput from './components/ChatInput.jsx'
import { useChat } from './hooks/useChat.js'
import { useDocuments } from './hooks/useDocuments.js'

export default function App() {
  const [filters, setFilters] = useState({ company: '', year: '' })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const documents = useDocuments()
  const chat = useChat()

  const send = (question) => chat.send(question, filters)

  function newChat() {
    chat.reset()
    setSidebarOpen(false)
  }

  const scope = [filters.company || 'All companies', filters.year ? `FY ${filters.year}` : 'All years'].join(' · ')

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        filters={filters}
        onFiltersChange={setFilters}
        documents={documents}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 md:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <p className="text-sm text-slate-400">{scope}</p>
        </header>

        <ChatWindow chat={chat} documents={documents} onExample={send} />
        <ChatInput onSend={send} disabled={chat.loading} />
      </main>
    </div>
  )
}