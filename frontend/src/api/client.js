const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')

async function request(path, options) {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error(`Cannot reach the API at ${BASE_URL}. Check that the server is running.`)
  }

  const body = await response.json().catch((error) => {
    if (error.name === 'AbortError') throw error
    return null
  })

  if (!response.ok) {
    const detail = typeof body?.detail === 'string' ? body.detail : response.statusText
    throw new Error(`Request failed (${response.status}): ${detail}`)
  }
  if (!body) throw new Error('The API returned an empty or invalid response.')
  return body
}

export async function getDocuments(signal) {
  const body = await request('/api/documents', { signal })
  return body.documents ?? []
}

export function askQuestion({ question, company, year }, signal) {
  return request('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, company: company || null, year: year ? Number(year) : null }),
    signal,
  })
}