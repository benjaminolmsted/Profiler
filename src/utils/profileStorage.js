/** localStorage key prefix — bump version if snapshot shape changes. */
const PREFIX = 'profiler:v1:'

/** Remembers last email typed for prefilling the welcome field. */
export const LAST_EMAIL_KEY = 'profiler:lastEmail'

export function normalizeEmail(email) {
  return String(email ?? '')
    .trim()
    .toLowerCase()
}

export function storageKeyForEmail(email) {
  const n = normalizeEmail(email)
  if (!n) return null
  return `${PREFIX}${encodeURIComponent(n)}`
}

/**
 * @param {string} email
 * @param {object} snapshot
 * @param {string} snapshot.currentScreen
 * @param {object} snapshot.results — derived latest for legacy readers
 * @param {object} [snapshot.surveyHistory] — append-only survey runs
 * @param {unknown[]} snapshot.guesses
 * @param {string[]} snapshot.sentences — derived latest sentence lines
 * @param {{ lines: string[], savedAt: string }[]} [snapshot.sentenceGenerations]
 * @param {string[]} snapshot.rankedSentences
 * @param {{ order: string[], savedAt: string, kind?: string }[]} [snapshot.rankedSentencesHistory]
 * @param {{ text: string, savedAt: string }[]} [snapshot.paragraphSegments]
 * @param {string} snapshot.paragraph — derived latest paragraph text
 */
export function saveProfilerSnapshot(email, snapshot) {
  const n = normalizeEmail(email)
  if (!n) return
  const key = storageKeyForEmail(n)
  if (!key) return
  const payload = {
    version: 1,
    email: n,
    currentScreen: snapshot.currentScreen,
    results: snapshot.results,
    surveyHistory: snapshot.surveyHistory ?? null,
    guesses: snapshot.guesses,
    sentences: snapshot.sentences,
    sentenceGenerations: snapshot.sentenceGenerations ?? [],
    rankedSentences: snapshot.rankedSentences,
    rankedSentencesHistory: snapshot.rankedSentencesHistory ?? [],
    paragraph: snapshot.paragraph ?? '',
    paragraphSegments: snapshot.paragraphSegments ?? [],
    savedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(key, JSON.stringify(payload))
    localStorage.setItem(LAST_EMAIL_KEY, n)
  } catch (e) {
    console.warn('[Profiler] save failed', e)
  }
}

export function loadProfilerSnapshot(email) {
  const key = storageKeyForEmail(email)
  if (!key) return null
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data?.version !== 1 || typeof data.currentScreen !== 'string') {
      return null
    }
    return data
  } catch {
    return null
  }
}

export function hasProfilerSnapshot(email) {
  return loadProfilerSnapshot(email) != null
}

export function clearProfilerSnapshot(email) {
  const key = storageKeyForEmail(email)
  if (!key) return
  try {
    localStorage.removeItem(key)
  } catch (e) {
    console.warn('[Profiler] clear failed', e)
  }
}

export function readLastEmailPrefill() {
  try {
    return localStorage.getItem(LAST_EMAIL_KEY) ?? ''
  } catch {
    return ''
  }
}
