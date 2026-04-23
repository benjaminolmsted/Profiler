import { useCallback, useState } from 'react'

/**
 * Dev: Vite proxy → api.anthropic.com with key from .env (never bundled).
 * Netlify: same path is rewritten in netlify.toml → serverless function (key in Netlify env only).
 */
const MESSAGES_PATH = '/api/anthropic/messages'
/** Claude API alias (Opus). Previously: claude-sonnet-4-6. */
const MODEL = 'claude-opus-4-7'
const MAX_TOKENS = 1000

function messageFromAnthropicError(data, status) {
  const err = data?.error
  const m = err?.message
  if (typeof m === 'string') return m
  if (m != null) return JSON.stringify(m)
  if (typeof err?.type === 'string') {
    return status ? `${err.type} (${status})` : err.type
  }
  if (typeof data?.message === 'string') return data.message
  return `Request failed (${status})`
}

export function useAnthropic() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const clearError = useCallback(() => setError(null), [])

  const callAnthropic = useCallback(async (prompt) => {
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(MESSAGES_PATH, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(messageFromAnthropicError(data, res.status))
      }
      const block = data?.content?.[0]
      const text =
        block?.type === 'text' && typeof block.text === 'string'
          ? block.text.trim()
          : ''
      if (!text) throw new Error('Empty response from API')
      return text
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      throw e
    } finally {
      setLoading(false)
    }
  }, [])

  return { callAnthropic, loading, error, clearError }
}
