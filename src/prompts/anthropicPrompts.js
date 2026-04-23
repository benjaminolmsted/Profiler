/**
 * Shared guidance for AI insight guesses, self-description sentences, and profile paragraphs.
 * Edit in one place so all three flows stay aligned.
 */
export const WRITING_STYLE_RULES = `Writing style (apply to everything you write):
- Use plain, concrete language: short sentences, everyday words, no filler or jargon for show.
- Be specific and grounded; avoid generic compliments, vague abstractions, and stock therapist phrases.
- Sound like a thoughtful human, not a template or chatbot; no meta-commentary about “the profile” or the task.
- Prefer vivid, falsifiable claims over hedging; if you hedge, keep it minimal and honest.
- Do not use the characters or words that follow after the colon: - , and but`

function fmtSchwartz(s) {
  return Object.entries(s)
    .map(([k, v]) => `${k}: ${v.toFixed(2)}/6`)
    .join('\n')
}

function fmtBigFive(b) {
  return Object.entries(b)
    .map(([k, v]) => `${k}: ${v.toFixed(2)}/5`)
    .join('\n')
}

function fmtDarkTriad(d) {
  return Object.entries(d)
    .map(([k, v]) => `${k}: ${v.toFixed(2)}/9`)
    .join('\n')
}

function scoreBlocks(results) {
  const { schwartz, bigfive, darktriad, ncs } = results
  const parts = []
  if (schwartz) parts.push(`Schwartz Values:\n${fmtSchwartz(schwartz)}`)
  if (bigfive) parts.push(`Big Five:\n${fmtBigFive(bigfive)}`)
  if (darktriad) parts.push(`Dark Triad:\n${fmtDarkTriad(darktriad)}`)
  if (typeof ncs === 'number') {
    parts.push(`Need for Cognition: ${ncs.toFixed(2)}/9`)
  }
  return parts.join('\n\n')
}

/**
 * `guesses` = existing rows before appending the next; each must already be rated,
 * except the API is never called with an unrated trailing row (caller pops first).
 */
export function buildIncrementalGuessPrompt(results, guesses) {
  const prev = (guesses || [])
    .filter((g) => g && typeof g.accuracy === 'number')
    .map(
      (g, i) =>
        `${i + 1}. "${g.statement}" — they rated this ${g.accuracy}/5 accuracy`,
    )
    .join('\n')

  const profile = scoreBlocks(results)
  const prevBlock = prev || '(none yet)'

  return `Here is psychological data gathered so far:

${profile}

Previous rated guesses:
${prevBlock}

${WRITING_STYLE_RULES}

Generate one new short statement about this person — a genuine insight, specific. Each sentence should be an atomic claim. Do not make multiple claims. If an earlier guess was rated 1–2, try a clearly different angle. Avoid repeating the same territory as previous guesses. Start with "You probably..." Return only the statement, nothing else. Maximum 20 words.`
}

export function buildSentencesPrompt({ schwartz, bigfive, darktriad, ncs, guesses }) {
  const g = Array.isArray(guesses) ? guesses : []
  const guessLines = g
    .map((guess, i) => {
      if (!guess || typeof guess.statement !== 'string') {
        return `${i + 1}. (not available)`
      }
      const a =
        typeof guess.accuracy === 'number' ? `${guess.accuracy}/5` : '—'
      return `${i + 1}. "${guess.statement}" — they rated this ${a}`
    })
    .join('\n')
  const nGuesses = g.length
  return `Here is a complete psychological profile of someone:

Schwartz Values:
${fmtSchwartz(schwartz)}
Big Five:
${fmtBigFive(bigfive)}
Dark Triad:
${fmtDarkTriad(darktriad)}
Need for Cognition: ${ncs.toFixed(2)}/9

During profiling, I made ${nGuesses} guesses about them:
${guessLines}

${WRITING_STYLE_RULES}

Write exactly 5 simple sentences this person could use to describe themselves to a stranger. Requirements:
- Each sentence must be standalone and specific to this person
- Derived from the scores and guess accuracy — not generic
- First person, present tense
- No two sentences cover the same territory
- Honest, including edges and contradictions
- Must not sound like AI wrote them
- Do not number them
- Each sentence should be an atomic claim.
- Do not make multiple claims per sentence.
Return only the 5 sentences, one per line, nothing else.`
}

function guessLine(g, i) {
  if (!g || typeof g.statement !== 'string') {
    return `${i + 1}. "(not available)" — —/5`
  }
  const acc = typeof g.accuracy === 'number' ? g.accuracy : '—'
  return `${i + 1}. "${g.statement}" — ${acc}/5`
}

export function buildParagraphPrompt(
  { schwartz, bigfive, darktriad, ncs, guesses },
  rankedSentences,
) {
  const g = Array.isArray(guesses) ? guesses : []
  const ranked = (Array.isArray(rankedSentences) ? rankedSentences : [])
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n')
  const guessBlock = g.map((row, i) => guessLine(row, i)).join('\n')
  return `Here is someone's complete psychological profile:

Schwartz Values:
${schwartz ? fmtSchwartz(schwartz) : '(not available)'}
Big Five:
${bigfive ? fmtBigFive(bigfive) : '(not available)'}
Dark Triad:
${darktriad ? fmtDarkTriad(darktriad) : '(not available)'}
Need for Cognition: ${typeof ncs === 'number' ? ncs.toFixed(2) : '—'}/9

Their sentences ranked from most to least like them:
${ranked || '(none)'}

Guesses and accuracy:
${guessBlock}

${WRITING_STYLE_RULES}

Write a single paragraph this person could share with a stranger. It should be honest, specific to this person, descriptive and use simple sentence construction. Use all the data given, and write the paragraph from scratch. Each sentence should be an atomic claim. Do not make multiple claims per sentence. Return only the paragraph, nothing else.`
}
