export function rankingOrdersEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false
  return JSON.stringify(a) === JSON.stringify(b)
}

/**
 * Entries for “Previous rankings” UI (omit snapshot that duplicates current pairwise order).
 */
export function previousRankingEntries(rankedSentences, history) {
  if (!Array.isArray(history)) return []
  return history.filter((entry) => {
    if (entry?.kind === 'pairwise' && rankingOrdersEqual(entry.order, rankedSentences))
      return false
    return true
  })
}
