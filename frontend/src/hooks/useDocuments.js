import { useCallback, useEffect, useState } from 'react'
import { getDocuments } from '../api/client.js'

export function useDocuments() {
  const [documents, setDocuments] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    getDocuments(controller.signal)
      .then((list) => {
        setDocuments(list)
        setError('')
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setStatus('error')
      })
    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  return { documents, status, error, reload }
}