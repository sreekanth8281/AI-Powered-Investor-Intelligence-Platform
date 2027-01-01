import { useEffect, useRef } from 'react'
import WelcomeScreen from './WelcomeScreen.jsx'
import Message from './Message.jsx'
import LoadingIndicator from './LoadingIndicator.jsx'
import ErrorBanner from './ErrorBanner.jsx'

export default function ChatWindow({ chat, documents, onExample }) {
  const { messages, loading, error, retry } = chat
  const end = useRef(null)

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, error])

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-4">
      {messages.length === 0 ? (
        <WelcomeScreen documents={documents.documents} status={documents.status} onExample={onExample} />
      ) : (
        <div className="mx-auto w-full max-w-3xl space-y-6 py-6" aria-live="polite">
          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
          {loading && <LoadingIndicator />}
          {error && <ErrorBanner message={error} onRetry={retry} />}
          <div ref={end} />
        </div>
      )}
    </div>
  )
}