import { useCallback, useState } from 'react'

/** Replace with Supabase Edge Function or env; placeholder for local dev */
export const ANTHROPIC_API_KEY = 'YOUR_ANTHROPIC_KEY_HERE'

const MODEL = 'claude-sonnet-4-20250514'
const MAX_TOKENS = 1000

export function useAnthropic() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const clearError = useCallback(() => setError(null), [])

  const callAnthropic = useCallback(async (prompt) => {
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg =
          data?.error?.message ||
          data?.message ||
          `Request failed (${res.status})`
        throw new Error(msg)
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
