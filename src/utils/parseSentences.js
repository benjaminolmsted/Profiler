/** Parse model output into sentence lines; defensive trimming. */
export function parseSentenceLines(text) {
  if (!text || typeof text !== 'string') return []
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10)
}
