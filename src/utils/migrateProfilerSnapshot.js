import { migrateLegacyResultsToSurveyHistory } from './surveyHistory'

function isSurveyHistoryShape(x) {
  return (
    x &&
    typeof x === 'object' &&
    Array.isArray(x.schwartz) &&
    Array.isArray(x.bigfive) &&
    Array.isArray(x.darktriad) &&
    Array.isArray(x.ncs)
  )
}

/**
 * Normalize snapshot from localStorage into append-only fields used by App.
 * @param {Record<string, unknown>} data
 */
export function migrateProfilerSnapshotData(data) {
  const surveyHistory = isSurveyHistoryShape(data.surveyHistory)
    ? JSON.parse(JSON.stringify(data.surveyHistory))
    : migrateLegacyResultsToSurveyHistory(data.results ?? null)

  const sentenceGenerations =
    Array.isArray(data.sentenceGenerations) &&
    data.sentenceGenerations.length > 0
      ? data.sentenceGenerations
      : Array.isArray(data.sentences) && data.sentences.length > 0
        ? [
            {
              lines: data.sentences,
              savedAt: data.savedAt ?? new Date(0).toISOString(),
            },
          ]
        : []

  const rankedSentencesHistory = Array.isArray(data.rankedSentencesHistory)
    ? data.rankedSentencesHistory.map((x) => ({
        order: [...(x.order ?? [])],
        savedAt: x.savedAt ?? new Date(0).toISOString(),
        kind: x.kind ?? 'superseded',
      }))
    : []

  const rankedSentences = Array.isArray(data.rankedSentences)
    ? [...data.rankedSentences]
    : []

  const paragraphSegments = migrateParagraphSegments(
    data.paragraphSegments,
    data.paragraph,
    data.paragraphHistory,
  )

  return {
    surveyHistory,
    sentenceGenerations,
    rankedSentences,
    rankedSentencesHistory,
    paragraphSegments,
  }
}

function migrateParagraphSegments(segments, legacyParagraph, legacyHistory) {
  if (Array.isArray(segments) && segments.length > 0) {
    return segments.map((s) => ({
      text: typeof s.text === 'string' ? s.text : '',
      savedAt: s.savedAt ?? new Date(0).toISOString(),
    }))
  }
  const out = []
  if (Array.isArray(legacyHistory)) {
    for (let i = legacyHistory.length - 1; i >= 0; i--) {
      const p = legacyHistory[i]
      if (p && typeof p.text === 'string')
        out.push({
          text: p.text,
          savedAt: p.savedAt ?? new Date(0).toISOString(),
        })
    }
  }
  if (typeof legacyParagraph === 'string' && legacyParagraph.trim()) {
    out.push({
      text: legacyParagraph.trim(),
      savedAt: new Date().toISOString(),
    })
  }
  return out
}
