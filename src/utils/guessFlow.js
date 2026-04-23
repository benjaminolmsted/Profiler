/**
 * Latest guess row is still waiting for an accuracy rating.
 */
export function hasUnratedGuess(guesses) {
  return (
    Array.isArray(guesses) &&
    guesses.length > 0 &&
    typeof guesses[guesses.length - 1]?.accuracy !== 'number'
  )
}

/**
 * Survey coverage required before guess index `nextIndex` (0-based) may be added.
 */
function surveysReadyForGuessIndex(results, nextIndex) {
  const { schwartz, bigfive, darktriad, ncs } = results
  if (nextIndex === 0) return !!schwartz
  if (nextIndex === 1) return !!schwartz && !!bigfive
  if (nextIndex === 2) return !!schwartz && !!bigfive && !!darktriad
  return (
    !!schwartz &&
    !!bigfive &&
    !!darktriad &&
    typeof ncs === 'number'
  )
}

/**
 * Whether we can append a new guess row (all existing rows rated, no trailing unrated).
 */
export function canAppendGuess(results, guesses) {
  const g = Array.isArray(guesses) ? guesses : []
  if (hasUnratedGuess(g)) return false
  const nextIndex = g.length
  for (let i = 0; i < nextIndex; i++) {
    if (typeof g[i]?.accuracy !== 'number') return false
  }
  return surveysReadyForGuessIndex(results, nextIndex)
}
