export const bigFiveStem = 'I see myself as someone who...'

export const bigFiveFragments = [
  'is reserved.',
  'is generally trusting.',
  'tends to be lazy.',
  'is relaxed, handles stress well.',
  'has few artistic interests.',
  'is outgoing, sociable.',
  'tends to find fault with others.',
  'does a thorough job.',
  'gets nervous easily.',
  'has an active imagination.',
]

export const bigFiveQuestions = bigFiveFragments.map(
  (f) => `${bigFiveStem} ${f}`,
)
