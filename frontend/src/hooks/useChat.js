import { useRef, useState } from 'react'
import { askQuestion } from '../api/client.js'

export function useChat() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const controller = useRef(null)
  const lastRequest = useRef(null)

  async function run(payload) {
    const current = new AbortController()
    controller.current = current
    lastRequest.current = payload
    setLoading(true)
    setError('')
    try {
      const data = await askQuestion(payload, current.signal)
      setMessages((list) => [
        ...list,
        { id: crypto.randomUUID(), role: 'assistant', content: data.answer ?? '', sources: data.sources ?? [] },
      ])
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    } finally {
      if (controller.current === current) setLoading(false)
    }
  }

  function send(question, filters) {
    const text = question.trim()
    if (!text || loading) return
    setMessages((list) => [...list, { id: crypto.randomUUID(), role: 'user', content: text, ...filters }])
    run({ question: text, ...filters })
  }

  function retry() {
    if (lastRequest.current && !loading) run(lastRequest.current)
  }

  function reset() {
    controller.current?.abort()
    controller.current = null
    setMessages([])
    setLoading(false)
    setError('')
  }

  return { messages, loading, error, send, retry, reset }
}