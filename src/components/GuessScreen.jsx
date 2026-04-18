import { useState } from 'react'

const btn =
  'min-w-[2.75rem] rounded-lg border border-[#404040] px-3 py-2.5 text-sm font-normal transition-colors hover:bg-[#1a1a1a]'

const btnSel = 'bg-[#fafafa] text-[#111] border-[#fafafa]'

export default function GuessScreen({ statement, onComplete }) {
  const [picked, setPicked] = useState(null)

  const handle = (n) => {
    if (picked != null) return
    setPicked(n)
    setTimeout(() => onComplete(n), 300)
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
            onClick={() => handle(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
