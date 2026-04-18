import { useEffect, useRef, useState } from 'react'
import { useSurveyProgress } from '../hooks/useSurvey'

const btn =
  'min-w-[2.25rem] rounded-lg border border-[#404040] px-3 py-2 text-sm font-normal transition-colors hover:bg-[#1a1a1a]'

const btnSelected = 'bg-[#fafafa] text-[#111] border-[#fafafa] hover:bg-[#fafafa]'

export default function SurveyShell({
  questions,
  scale,
  scaleLabels,
  stem,
  onComplete,
}) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(() =>
    Array.from({ length: questions.length }, () => null),
  )
  const advanceTimer = useRef(null)
  const progress = useSurveyProgress(index, questions.length)

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    }
  }, [])

  const handlePick = (value) => {
    const i = index
    setAnswers((prev) => {
      const next = [...prev]
      next[i] = value
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
      advanceTimer.current = setTimeout(() => {
        if (i >= questions.length - 1) {
          onComplete(next)
        } else {
          setIndex((x) => x + 1)
        }
      }, 300)
      return next
    })
  }

  const handleBack = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
    if (index > 0) setIndex((x) => x - 1)
  }

  const current = questions[index]
  const currentAnswer = answers[index]

  return (
    <div className="mx-auto w-full max-w-[400px] px-4 pb-16 pt-8">
      <div
        className="mb-8 h-[3px] w-full overflow-hidden rounded-full bg-[#262626]"
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[#e5e5e5] transition-[width] duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {stem ? (
        <p className="mb-3 text-sm font-medium text-[#a3a3a3]">{stem}</p>
      ) : null}

      <p className="mb-10 text-lg font-medium leading-snug text-[#fafafa]">
        {current}
      </p>

      <div className="mb-2 w-full">
        <div
          className="grid w-full gap-2"
          style={{
            gridTemplateColumns: `repeat(${scale}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: scale }, (_, k) => k + 1).map((n) => (
            <button
              key={n}
              type="button"
              className={`${btn} min-w-0 w-full max-w-full shrink px-2 ${currentAnswer === n ? btnSelected : ''}`}
              onClick={() => handlePick(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="mt-3 flex w-full gap-3 text-xs font-normal leading-tight text-[#a3a3a3]">
          <span className="min-w-0 flex-1 text-left">{scaleLabels[0]}</span>
          <span className="min-w-0 flex-1 text-right">{scaleLabels[1]}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          className={`${btn} px-4`}
          onClick={handleBack}
          disabled={index === 0}
        >
          Back
        </button>
      </div>
    </div>
  )
}
