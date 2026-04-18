import { useState } from 'react'
import LoadingScreen from './LoadingScreen'
import ScoreBarRow from './ScoreBarRow'
import { buildParagraphPrompt } from '../prompts/anthropicPrompts'

function StarRow({ n }) {
  return (
    <span className="text-[#e5e5e5]" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i}>{i <= n ? '★' : '☆'}</span>
      ))}
    </span>
  )
}

export default function Profile({
  results,
  guesses,
  rankedSentences,
  paragraph,
  setParagraph,
  callAnthropic,
}) {
  const [writing, setWriting] = useState(false)
  const [err, setErr] = useState(null)
  const [copyInsightsActive, setCopyInsightsActive] = useState(false)
  const [exportJsonActive, setExportJsonActive] = useState(false)

  const { schwartz, bigfive, darktriad, ncs } = results

  const alignmentBars =
    rankedSentences?.map((_, i) => ({
      label: `Rank ${i + 1}`,
      value: ((rankedSentences.length - i) / rankedSentences.length) * 9,
      max: 9,
    })) ?? []

  const handleParagraph = async () => {
    setErr(null)
    setWriting(true)
    try {
      const text = await callAnthropic(
        buildParagraphPrompt(
          { ...results, guesses },
          rankedSentences ?? [],
        ),
      )
      setParagraph(text)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not generate paragraph')
    } finally {
      setWriting(false)
    }
  }

  const copyText = async (t) => {
    try {
      await navigator.clipboard.writeText(t)
    } catch {
      /* ignore */
    }
  }

  const insightsPlain = [...guesses]
    .sort((a, b) => b.accuracy - a.accuracy)
    .map(
      (g, i) =>
        `${i + 1}. "${g.statement}"\nYou rated this: ${g.accuracy}/5\n`,
    )
    .join('\n')

  // Hover matches Generate paragraph; "pressed" flash must differ from hover or it looks like a noop.
  const insightButtonClass = (pressed) =>
    `rounded-lg border px-4 py-2 text-sm font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
      pressed
        ? 'border-[#525252] bg-[#262626]'
        : 'border-[#404040] hover:bg-[#141414]'
    }`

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
      guesses,
      rankedSentences: rankedSentences ?? [],
      paragraph: paragraph ?? null,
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

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-24 pt-10">
      <h2 className="mb-10 text-xl font-medium text-[#fafafa]">Your profile</h2>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
          Schwartz Values
        </h3>
        {schwartz &&
          Object.entries(schwartz).map(([k, v]) => (
            <ScoreBarRow key={k} label={k} value={v} max={6} />
          ))}
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">Big Five</h3>
        {bigfive &&
          Object.entries(bigfive).map(([k, v]) => (
            <ScoreBarRow key={k} label={k} value={v} max={5} />
          ))}
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">Dark Triad</h3>
        {darktriad &&
          Object.entries(darktriad).map(([k, v]) => (
            <ScoreBarRow key={k} label={k} value={v} max={9} />
          ))}
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
          Need for Cognition
        </h3>
        {typeof ncs === 'number' ? (
          <ScoreBarRow label="NCS (mean)" value={ncs} max={9} />
        ) : null}
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">Alignment</h3>
        <p className="mb-4 text-xs text-[#737373]">
          How strongly each ranked sentence fits (derived from rank order).
        </p>
        {alignmentBars.map((row, i) => (
          <ScoreBarRow
            key={i}
            label={row.label}
            value={row.value}
            max={row.max}
          />
        ))}
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
          Your sentences
        </h3>
        <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-[#e5e5e5]">
          {rankedSentences.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="mb-14">
        <h3 className="mb-4 text-sm font-medium text-[#a3a3a3]">
          Your paragraph
        </h3>
        {writing ? (
          <LoadingScreen variant="writing" />
        ) : (
          <>
            <button
              type="button"
              className="mb-6 w-full rounded-lg border border-[#404040] py-3 text-sm font-medium hover:bg-[#141414]"
              onClick={handleParagraph}
            >
              Generate paragraph
            </button>
            {err ? (
              <p className="mb-4 text-sm text-red-400">{err}</p>
            ) : null}
            {paragraph ? (
              <>
                <p className="mb-4 text-base font-normal leading-relaxed text-[#e5e5e5]">
                  {paragraph}
                </p>
                <button
                  type="button"
                  className="rounded-lg border border-[#404040] px-4 py-2 text-sm hover:bg-[#141414]"
                  onClick={() => copyText(paragraph)}
                >
                  Copy paragraph
                </button>
              </>
            ) : null}
          </>
        )}
      </section>

      <section className="border-t border-[#262626] pt-12">
        <h3 className="mb-8 text-lg font-medium text-[#fafafa]">
          How well did the AI guess from survey results?
        </h3>
        <div className="mb-8 space-y-4">
          {[...guesses]
            .sort((a, b) => b.accuracy - a.accuracy)
            .map((g, i) => (
              <div
                key={i}
                className="rounded-[10px] border border-[#404040] bg-[#141414] p-4"
              >
                <p className="mb-3 text-sm leading-relaxed text-[#e5e5e5]">
                  {g.statement}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#a3a3a3]">
                  <StarRow n={g.accuracy} />
                  <span>
                    {g.accuracy}/5
                  </span>
                </div>
              </div>
            ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={insightButtonClass(copyInsightsActive)}
            onClick={handleCopyInsights}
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
    </div>
  )
}
