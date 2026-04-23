import { useState } from 'react'
import { buildParagraphPrompt } from '../prompts/anthropicPrompts'
import { formatHistoryTimestamp } from '../utils/formatHistoryTimestamp'
import { previousRankingEntries } from '../utils/rankingHistoryUi'
import { ProfileInsightsExport, SurveyScoresSections } from './ProfileSharedSections'
import RankedSentencesList from './RankedSentencesList'

function hasSurveyResult(kind, results) {
  switch (kind) {
    case 'schwartz':
      return !!results.schwartz
    case 'bigfive':
      return !!results.bigfive
    case 'darktriad':
      return !!results.darktriad
    case 'ncs':
      return typeof results.ncs === 'number'
    default:
      return false
  }
}

function guessReady(guesses, index) {
  const g = guesses[index]
  return g != null && typeof g.accuracy === 'number'
}

function canAccessBigFive(results, guesses) {
  return hasSurveyResult('schwartz', results) && guessReady(guesses, 0)
}

function canAccessDarkTriad(results, guesses) {
  return hasSurveyResult('bigfive', results) && guessReady(guesses, 1)
}

function canAccessNcs(results, guesses) {
  return hasSurveyResult('darktriad', results) && guessReady(guesses, 2)
}

function canGenerateParagraph(rankedSentences) {
  return Array.isArray(rankedSentences) && rankedSentences.length > 0
}

/** Four surveys done and at least four rated guesses (extras allowed). */
function canGenerateSentences(results, guesses) {
  const g = Array.isArray(guesses) ? guesses : []
  const ratedCount = g.filter(
    (x) => x && typeof x.accuracy === 'number',
  ).length
  return (
    hasSurveyResult('schwartz', results) &&
    hasSurveyResult('bigfive', results) &&
    hasSurveyResult('darktriad', results) &&
    typeof results.ncs === 'number' &&
    ratedCount >= 4
  )
}

const SURVEYS = [
  {
    kind: 'schwartz',
    name: 'Schwartz Values',
    lockedHint: null,
    canAccess: () => true,
  },
  {
    kind: 'bigfive',
    name: 'Big Five',
    lockedHint: 'Finish Schwartz and the first insight step first.',
    canAccess: canAccessBigFive,
  },
  {
    kind: 'darktriad',
    name: 'Dark Triad',
    lockedHint: 'Finish Big Five and the next insight step first.',
    canAccess: canAccessDarkTriad,
  },
  {
    kind: 'ncs',
    name: 'Need for Cognition',
    lockedHint: 'Finish Dark Triad and the next insight step first.',
    canAccess: canAccessNcs,
  },
]

const widgetShell =
  'flex flex-col rounded-[10px] border border-[#404040] bg-[#141414] p-4'

function StarRow({ n }) {
  return (
    <span className="text-[#e5e5e5]" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i}>{i <= n ? '★' : '☆'}</span>
      ))}
    </span>
  )
}

const EXTRA_WIDGETS = [
  {
    id: 'entropy-streams',
    title: 'Entropy Streams',
    blurb: 'What are your data inputs?',
  },
  {
    id: 'thinking-modalities',
    title: 'Thinking Modalities',
    blurb: 'Where do you think?',
  },
  {
    id: 'artifacts-of-work',
    title: 'Artifacts of Work',
    blurb: 'What have you made?',
  },
  {
    id: 'trajectory',
    title: 'Trajectory',
    blurb: 'Where are you going?',
  },
]

export default function HomeScreen({
  results,
  surveyHistory,
  guesses,
  sentences,
  rankedSentences,
  setRankedSentences,
  rankedSentencesHistory,
  paragraph,
  commitParagraph,
  paragraphSegments,
  sentenceGenerations,
  callAnthropic,
  onTakeSurvey,
  onRetakeSurvey,
  canGenerateGuess,
  onGenerateGuess,
  onGenerateSentences,
  onContinuePairwise,
}) {
  const [paragraphBusy, setParagraphBusy] = useState(false)
  const [paragraphErr, setParagraphErr] = useState(null)

  const canRank = Array.isArray(sentences) && sentences.length > 0
  const canGen = canGenerateSentences(results, guesses)
  const canParagraph = canGenerateParagraph(rankedSentences)
  const hasParagraph =
    typeof paragraph === 'string' && paragraph.trim().length > 0
  const previousParagraphs = Array.isArray(paragraphSegments)
    ? paragraphSegments.slice(0, -1)
    : []
  const rankingHistoryShown = previousRankingEntries(
    rankedSentences,
    rankedSentencesHistory,
  )

  const handleParagraph = async () => {
    setParagraphErr(null)
    setParagraphBusy(true)
    try {
      const text = await callAnthropic(
        buildParagraphPrompt(
          { ...results, guesses },
          rankedSentences ?? [],
        ),
      )
      commitParagraph(text)
    } catch (e) {
      setParagraphErr(
        e instanceof Error ? e.message : 'Could not generate paragraph',
      )
    } finally {
      setParagraphBusy(false)
    }
  }

  const copyText = async (t) => {
    try {
      await navigator.clipboard.writeText(t)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-[720px] px-4 pb-20 pt-10">
      <div className="mb-8">
        <h1 className="text-2xl font-medium text-[#fafafa]">Your profile</h1>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {SURVEYS.map(({ kind, name, lockedHint, canAccess }) => {
          const unlocked = canAccess(results, guesses)
          const done = hasSurveyResult(kind, results)
          return (
            <div
              key={kind}
              className={`${widgetShell} ${!unlocked ? 'opacity-60' : ''}`}
            >
              <h2 className="mb-1 text-sm font-medium text-[#fafafa]">{name}</h2>
              {!unlocked && lockedHint ? (
                <p className="mb-3 text-xs text-[#737373]">{lockedHint}</p>
              ) : (
                <p className="mb-3 text-xs text-[#737373]">
                  {done ? 'Completed — you can retake anytime.' : 'Not started.'}
                </p>
              )}
              <button
                type="button"
                disabled={!unlocked}
                onClick={() =>
                  done ? onRetakeSurvey(kind) : onTakeSurvey(kind)
                }
                className="mt-auto rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {done ? 'Retake survey' : 'Take survey'}
              </button>
            </div>
          )
        })}
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-[#737373]">
          Your scores
        </h2>
        <SurveyScoresSections
          results={results}
          surveyHistory={surveyHistory}
          compact
        />
      </div>

      <div className={`${widgetShell} mb-6`}>
        <h2 className="mb-3 text-sm font-medium text-[#fafafa]">
          Guesses and ratings
        </h2>
        {!Array.isArray(guesses) || guesses.length === 0 ? (
          <p className="text-xs text-[#737373]">
            No guesses yet — complete a survey and run an insight step to see them
            here.
          </p>
        ) : (
          <ul className="space-y-3">
            {guesses.map((g, i) => (
              <li
                key={i}
                className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
              >
                <p className="text-sm leading-relaxed text-[#e5e5e5]">
                  {g?.statement ?? ''}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#a3a3a3]">
                  {typeof g?.accuracy === 'number' ? (
                    <>
                      <StarRow n={g.accuracy} />
                      <span>{g.accuracy}/5</span>
                    </>
                  ) : (
                    <span className="text-[#737373]">Not rated yet</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={`${widgetShell} mb-3`}>
        <h2 className="mb-1 text-sm font-medium text-[#fafafa]">
          AI insight (guess)
        </h2>
        <p className="mb-4 text-xs leading-relaxed text-[#737373]">
          Creates a short &quot;You probably…&quot; line to rate 1–5. Unlocks step
          by step as you finish each survey and the prior guess. After the first
          full round, you can keep generating more — each new line is added without
          replacing older guesses.
        </p>
        <button
          type="button"
          disabled={!canGenerateGuess}
          onClick={onGenerateGuess}
          className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Generate guess
        </button>
        {!canGenerateGuess ? (
          <p className="mt-3 text-xs text-[#525252]">
            Complete the Schwartz survey first, then each survey and guess in
            order, to unlock the next insight.
          </p>
        ) : null}
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-[#737373]">
          More
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {EXTRA_WIDGETS.map(({ id, title, blurb }) => (
            <div key={id} className={`${widgetShell} opacity-90`}>
              <h3 className="mb-1 text-sm font-medium text-[#fafafa]">{title}</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-[#737373]">
                {blurb}
              </p>
              <button
                type="button"
                disabled
                className="mt-auto cursor-not-allowed rounded-lg border border-[#2e2e2e] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#525252]"
              >
                Soon
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={widgetShell}>
        <h2 className="mb-1 text-sm font-medium text-[#fafafa]">
          Ranked sentences
        </h2>
        <p className="mb-3 text-xs leading-relaxed text-[#737373]">
          Order from pairwise comparison — most like you first. Drag a row to
          reorder anytime.
        </p>
        {!Array.isArray(rankedSentences) || rankedSentences.length === 0 ? (
          <p className="text-xs text-[#737373]">
            No ranking yet — use Continue below, then return here after you
            finish ordering.
          </p>
        ) : (
          <RankedSentencesList
            sentences={rankedSentences}
            onReorder={setRankedSentences}
          />
        )}
        {rankingHistoryShown.length > 0 ? (
          <details className="mt-4 border-t border-[#2a2a2a] pt-3">
            <summary className="cursor-pointer text-xs text-[#737373]">
              Previous rankings ({rankingHistoryShown.length})
            </summary>
            <div className="mt-3 space-y-4">
              {rankingHistoryShown.map((entry, idx) => (
                <div
                  key={`${entry.savedAt}-${idx}`}
                  className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                >
                  <p className="mb-2 text-xs text-[#737373]">
                    {formatHistoryTimestamp(entry.savedAt)}
                  </p>
                  <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-[#a3a3a3]">
                    {entry.order.map((s, j) => (
                      <li key={`${entry.savedAt}-${j}`}>{s}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </div>

      <div className={`${widgetShell} mt-3`}>
        <h2 className="mb-1 text-sm font-medium text-[#fafafa]">
          Sentence comparison
        </h2>
        <p className="mb-4 text-xs leading-relaxed text-[#737373]">
          Generate lines about you, then compare them pairwise. Needs all four
          surveys and the four quick insight steps in between.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canGen}
            onClick={() => onGenerateSentences(canRank)}
            className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {canRank ? 'Regenerate' : 'Generate'}
          </button>
          <button
            type="button"
            disabled={!canRank}
            onClick={onContinuePairwise}
            className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue
          </button>
        </div>
        {!canGen ? (
          <p className="mt-3 text-xs text-[#525252]">
            Complete all surveys and insight prompts first to unlock generation.
          </p>
        ) : null}
      </div>

      <div className={`${widgetShell} mt-3`}>
        <h2 className="mb-1 text-sm font-medium text-[#fafafa]">
          Paragraph description
        </h2>
        <p className="mb-4 text-xs leading-relaxed text-[#737373]">
          A short paragraph you could share with a stranger, built from your
          scores, guesses, and how you ranked your sentences. Finish the sentence
          comparison first.
        </p>
        {hasParagraph ? (
          <div className="mb-4">
            <p className="mb-3 whitespace-pre-wrap text-sm leading-relaxed text-[#d4d4d4]">
              {paragraph.trim()}
            </p>
            <button
              type="button"
              onClick={() => copyText(paragraph)}
              className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a]"
            >
              Copy paragraph
            </button>
          </div>
        ) : null}
        {previousParagraphs.length > 0 ? (
          <details className="mb-4 border-t border-[#2a2a2a] pt-3">
            <summary className="cursor-pointer text-xs text-[#737373]">
              Previous paragraphs ({previousParagraphs.length})
            </summary>
            <div className="mt-3 space-y-4">
              {previousParagraphs.map((entry, idx) => (
                <div
                  key={`${entry.savedAt}-${idx}`}
                  className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                >
                  <p className="mb-2 text-xs text-[#737373]">
                    {formatHistoryTimestamp(entry.savedAt)}
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#a3a3a3]">
                    {entry.text}
                  </p>
                </div>
              ))}
            </div>
          </details>
        ) : null}
        {paragraphErr ? (
          <p className="mb-3 text-xs text-red-400/90">{paragraphErr}</p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canParagraph || paragraphBusy}
            onClick={handleParagraph}
            className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {paragraphBusy ? 'Generating…' : hasParagraph ? 'Regenerate' : 'Generate'}
          </button>
        </div>
        {!canParagraph ? (
          <p className="mt-3 text-xs text-[#525252]">
            Complete the sentence comparison to unlock paragraph generation.
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        <ProfileInsightsExport
          guesses={guesses}
          results={results}
          surveyHistory={surveyHistory}
          sentenceGenerations={sentenceGenerations}
          rankedSentences={rankedSentences}
          rankedSentencesHistory={rankedSentencesHistory}
          paragraph={paragraph}
          paragraphSegments={paragraphSegments}
          compact
        />
      </div>
    </div>
  )
}
