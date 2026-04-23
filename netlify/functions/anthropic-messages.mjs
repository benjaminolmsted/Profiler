const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: { message: 'Method not allowed' } })
  }

  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    return json(500, {
      error: { message: 'Server misconfiguration: ANTHROPIC_API_KEY is not set' },
    })
  }

  if (!event.body) {
    return json(400, { error: { message: 'Missing request body' } })
  }

  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: event.body,
    })

    const text = await res.text()
    const contentType = res.headers.get('content-type') || 'application/json'
    return {
      statusCode: res.status,
      headers: { 'content-type': contentType },
      body: text,
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Upstream request failed'
    return json(502, { error: { message } })
  }
}

function json(statusCode, data) {
  return {
    statusCode,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  }
}
