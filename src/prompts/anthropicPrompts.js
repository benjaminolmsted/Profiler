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

export function buildGuess1Prompt(schwartz) {
  return `Here are someone's Schwartz Values Survey scores:
${fmtSchwartz(schwartz)}

Generate a single short statement about this person that is a genuine insight — specific and mildly surprising, not obvious from the scores alone. Start with "You probably..." Return only the statement, nothing else. Maximum 20 words.`
}

export function buildGuess2Prompt({ schwartz, bigfive, guesses }) {
  const prev = guesses[0]
  return `Here are someone's psychological scores so far:

Schwartz Values:
${fmtSchwartz(schwartz)}
Big Five:
${fmtBigFive(bigfive)}

Previous guess: "${prev.statement}" — they rated this ${prev.accuracy}/5 accuracy.

Generate one new statement about this person. If the previous guess scored 1-2, try a completely different angle. Start with "You probably..." Return only the statement. Maximum 20 words.`
}

export function buildGuess3Prompt({ schwartz, bigfive, darktriad, guesses }) {
  const g = guesses
  return `Here are someone's psychological scores so far:

Schwartz Values:
${fmtSchwartz(schwartz)}
Big Five:
${fmtBigFive(bigfive)}
Dark Triad:
${fmtDarkTriad(darktriad)}

Previous guesses:
1. "${g[0].statement}" — rated ${g[0].accuracy}/5
2. "${g[1].statement}" — rated ${g[1].accuracy}/5

Generate one new statement. Avoid territory covered by previous guesses. Start with "You probably..." Return only the statement. Maximum 20 words.`
}

export function buildGuess4Prompt({ schwartz, bigfive, darktriad, ncs, guesses }) {
  const g = guesses
  return `Here are someone's complete psychological scores:

Schwartz Values:
${fmtSchwartz(schwartz)}
Big Five:
${fmtBigFive(bigfive)}
Dark Triad:
${fmtDarkTriad(darktriad)}
Need for Cognition: ${ncs.toFixed(2)}/9

Previous guesses:
1. "${g[0].statement}" — rated ${g[0].accuracy}/5
2. "${g[1].statement}" — rated ${g[1].accuracy}/5
3. "${g[2].statement}" — rated ${g[2].accuracy}/5

Generate one final guess. Make it the most specific and personal of the four. Start with "You probably..." Return only the statement. Maximum 20 words.`
}

export function buildSentencesPrompt({ schwartz, bigfive, darktriad, ncs, guesses }) {
  const g = guesses
  return `Here is a complete psychological profile of someone:

Schwartz Values:
${fmtSchwartz(schwartz)}
Big Five:
${fmtBigFive(bigfive)}
Dark Triad:
${fmtDarkTriad(darktriad)}
Need for Cognition: ${ncs.toFixed(2)}/9

During profiling, I made four guesses about them:
1. "${g[0].statement}" — they rated this ${g[0].accuracy}/5
2. "${g[1].statement}" — they rated this ${g[1].accuracy}/5
3. "${g[2].statement}" — they rated this ${g[2].accuracy}/5
4. "${g[3].statement}" — they rated this ${g[3].accuracy}/5

Write exactly 10 sentences this person could use to describe themselves to a stranger they might deeply connect with. Requirements:
- Each sentence must be standalone and specific to this person
- Derived from the scores and guess accuracy — not generic
- First person, present tense
- No two sentences cover the same territory
- Honest, including edges and contradictions
- Must not sound like AI wrote them
- Do not number them
Return only the 10 sentences, one per line, nothing else.`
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
  const guessBlock = [0, 1, 2, 3].map((i) => guessLine(g[i], i)).join('\n')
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

Write a single paragraph this person could share with someone they might deeply connect with. It should be honest, specific to this person, and must not sound like AI wrote it. Lead with what ranked highest. Do not use the sentences verbatim — rewrite in a natural voice. Return only the paragraph, nothing else.`
}
