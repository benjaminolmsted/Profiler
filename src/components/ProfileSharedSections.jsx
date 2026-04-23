import { useState } from 'react'
import ScoreBarRow from './ScoreBarRow'
import { formatHistoryTimestamp } from '../utils/formatHistoryTimestamp'

const emptySurveyHistory = {
  schwartz: [],
  bigfive: [],
  darktriad: [],
  ncs: [],
}

/**
 * Schwartz, Big Five, Dark Triad, NCS with optional earlier runs (append-only history).
 * @param {{ compact?: boolean }} props.compact — tighter spacing for home widgets
 */
export function SurveyScoresSections({ results, surveyHistory, compact = false }) {
  const sh = surveyHistory ?? emptySurveyHistory
  const { schwartz, bigfive, darktriad, ncs } = results
  const gap = compact ? 'mb-6' : 'mb-14'
  const inner = compact ? 'rounded-[10px] border border-[#404040] bg-[#141414] p-4' : ''

  const wrap = (children) =>
    compact ? (
      <div className={`${inner} ${gap}`}>{children}</div>
    ) : (
      <section className={gap}>{children}</section>
    )

  return (
    <>
      {wrap(
        <>
          <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
            Schwartz Values
          </h3>
          {schwartz &&
            Object.entries(schwartz).map(([k, v]) => (
              <ScoreBarRow key={k} label={k} value={v} max={6} />
            ))}
          {sh.schwartz.length > 1 ? (
            <details className="mt-4 border-t border-[#2a2a2a] pt-4">
              <summary className="cursor-pointer text-xs text-[#737373]">
                Earlier runs ({sh.schwartz.length - 1})
              </summary>
              <div className="mt-3 space-y-4">
                {sh.schwartz.slice(0, -1).map((run, idx) => (
                  <div
                    key={`schwartz-${run.savedAt}-${idx}`}
                    className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                  >
                    <p className="mb-3 text-xs text-[#737373]">
                      {formatHistoryTimestamp(run.savedAt)}
                    </p>
                    {Object.entries(run.data).map(([k, v]) => (
                      <ScoreBarRow key={k} label={k} value={v} max={6} />
                    ))}
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </>,
      )}

      {wrap(
        <>
          <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">Big Five</h3>
          {bigfive &&
            Object.entries(bigfive).map(([k, v]) => (
              <ScoreBarRow key={k} label={k} value={v} max={5} />
            ))}
          {sh.bigfive.length > 1 ? (
            <details className="mt-4 border-t border-[#2a2a2a] pt-4">
              <summary className="cursor-pointer text-xs text-[#737373]">
                Earlier runs ({sh.bigfive.length - 1})
              </summary>
              <div className="mt-3 space-y-4">
                {sh.bigfive.slice(0, -1).map((run, idx) => (
                  <div
                    key={`bigfive-${run.savedAt}-${idx}`}
                    className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                  >
                    <p className="mb-3 text-xs text-[#737373]">
                      {formatHistoryTimestamp(run.savedAt)}
                    </p>
                    {Object.entries(run.data).map(([k, v]) => (
                      <ScoreBarRow key={k} label={k} value={v} max={5} />
                    ))}
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </>,
      )}

      {wrap(
        <>
          <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">Dark Triad</h3>
          {darktriad &&
            Object.entries(darktriad).map(([k, v]) => (
              <ScoreBarRow key={k} label={k} value={v} max={9} />
            ))}
          {sh.darktriad.length > 1 ? (
            <details className="mt-4 border-t border-[#2a2a2a] pt-4">
              <summary className="cursor-pointer text-xs text-[#737373]">
                Earlier runs ({sh.darktriad.length - 1})
              </summary>
              <div className="mt-3 space-y-4">
                {sh.darktriad.slice(0, -1).map((run, idx) => (
                  <div
                    key={`darktriad-${run.savedAt}-${idx}`}
                    className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                  >
                    <p className="mb-3 text-xs text-[#737373]">
                      {formatHistoryTimestamp(run.savedAt)}
                    </p>
                    {Object.entries(run.data).map(([k, v]) => (
                      <ScoreBarRow key={k} label={k} value={v} max={9} />
                    ))}
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </>,
      )}

      {wrap(
        <>
          <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
            Need for Cognition
          </h3>
          {typeof ncs === 'number' ? (
            <ScoreBarRow label="NCS (mean)" value={ncs} max={9} />
          ) : null}
          {sh.ncs.length > 1 ? (
            <details className="mt-4 border-t border-[#2a2a2a] pt-4">
              <summary className="cursor-pointer text-xs text-[#737373]">
                Earlier runs ({sh.ncs.length - 1})
              </summary>
              <div className="mt-3 space-y-4">
                {sh.ncs.slice(0, -1).map((run, idx) => (
                  <div
                    key={`ncs-${run.savedAt}-${idx}`}
                    className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                  >
                    <p className="mb-3 text-xs text-[#737373]">
                      {formatHistoryTimestamp(run.savedAt)}
                    </p>
                    <ScoreBarRow label="NCS (mean)" value={run.data} max={9} />
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </>,
      )}
    </>
  )
}

const insightButtonClass = (pressed) =>
  `rounded-lg border px-4 py-2 text-sm font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
    pressed
      ? 'border-[#525252] bg-[#262626]'
      : 'border-[#404040] hover:bg-[#141414]'
  }`

/**
 * Copy insights + Export JSON (same payload as profile export).
 */
export function ProfileInsightsExport({
  guesses,
  results,
  surveyHistory,
  sentenceGenerations,
  rankedSentences,
  rankedSentencesHistory,
  paragraph,
  paragraphSegments,
  compact = false,
}) {
  const [copyInsightsActive, setCopyInsightsActive] = useState(false)
  const [exportJsonActive, setExportJsonActive] = useState(false)

  const sh = surveyHistory ?? emptySurveyHistory

  const ratedGuesses = [...(guesses ?? [])].filter(
    (g) => g && typeof g.accuracy === 'number',
  )
  const insightsPlain = [...ratedGuesses]
    .sort((a, b) => b.accuracy - a.accuracy)
    .map(
      (g, i) =>
        `${i + 1}. "${g.statement}"\nYou rated this: ${g.accuracy}/5\n`,
    )
    .join('\n')

  const handleCopyInsights = async () => {
    setCopyInsightsActive(true)
    window.setTimeout(() => setCopyInsightsActive(false), 450)
    try {
      await navigator.clipboard.writeText(insightsPlain)
    } catch {
      /* ignore */
    }
  }

  const exportJson = () => {
    setExportJsonActive(true)
    window.setTimeout(() => setExportJsonActive(false), 450)
    const payload = {
      exportedAt: new Date().toISOString(),
      results,
      surveyHistory: sh,
      sentenceGenerations: sentenceGenerations ?? [],
      guesses,
      rankedSentences: rankedSentences ?? [],
      rankedSentencesHistory: rankedSentencesHistory ?? [],
      paragraph: paragraph ?? null,
      paragraphSegments: paragraphSegments ?? [],
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `profiler-profile-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const gap = compact ? 'mb-6' : 'mb-0'
  const inner = compact
    ? 'rounded-[10px] border border-[#404040] bg-[#141414] p-4'
    : 'border-t border-[#262626] pt-12'

  return (
    <section className={`${inner} ${gap}`}>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={insightButtonClass(copyInsightsActive)}
          onClick={handleCopyInsights}
          disabled={ratedGuesses.length === 0}
        >
          Copy insights
        </button>
        <button
          type="button"
          className={insightButtonClass(exportJsonActive)}
          onClick={exportJson}
        >
          Export JSON
        </button>
      </div>
    </section>
  )
}
