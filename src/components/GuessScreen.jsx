import { useState } from 'react'

const btn =
  'min-w-[2.75rem] rounded-lg border border-[#404040] px-3 py-2.5 text-sm font-normal transition-colors hover:bg-[#1a1a1a]'

const btnSel = 'bg-[#fafafa] text-[#111] border-[#fafafa]'

const actionBtn =
  'rounded-lg border border-[#404040] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-[#1a1a1a]'

export default function GuessScreen({
  statement,
  onComplete,
  onGuessAgain,
  continueLabel = 'Continue to next section',
}) {
  const [picked, setPicked] = useState(null)

  const pick = (n) => {
    if (picked != null) return
    setPicked(n)
  }

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[560px] flex-col justify-center px-4 pb-16 pt-12">
      <p className="mb-6 text-center text-sm text-[#a3a3a3]">
        Based on what you&apos;ve shared so far, I think...
      </p>
      <p className="mb-12 text-center text-xl font-medium leading-snug text-[#fafafa]">
        {statement}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`${btn} ${picked === n ? btnSel : ''}`}
            onClick={() => pick(n)}
          >
            {n}
          </button>
        ))}
      </div>

      {picked != null ? (
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className={actionBtn} onClick={onGuessAgain}>
            Guess again
          </button>
          <button
            type="button"
            className={`${actionBtn} border-[#fafafa] bg-[#fafafa] text-[#111] hover:bg-[#e5e5e5]`}
            onClick={() => onComplete(picked)}
          >
            {continueLabel}
          </button>
        </div>
      ) : null}
    </div>
  )
}
