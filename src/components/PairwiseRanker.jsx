import { useEffect, useMemo, useRef, useState } from 'react'
import {
  estimateMaxComparisons,
  mergeSortYielding,
} from '../utils/mergeSortInteractive'

function computeState(pool, history) {
  if (pool.length === 0) {
    return { done: true, rank: [], compare: null }
  }
  if (pool.length === 1) {
    return { done: true, rank: pool, compare: null }
  }
  const gen = mergeSortYielding([...pool])
  let step = gen.next()
  for (const h of history) {
    if (step.done) break
    step = gen.next(h)
  }
  if (step.done) {
    return { done: true, rank: step.value, compare: null }
  }
  const v = step.value
  return {
    done: false,
    rank: null,
    compare: { left: v.left, right: v.right },
  }
}

const cardBtn =
  'rounded-[10px] border border-[#404040] bg-[#141414] p-4 text-left text-sm font-normal leading-relaxed text-[#e5e5e5] transition-colors hover:bg-[#1a1a1a]'

export default function PairwiseRanker({ sentences, onComplete, onGoHome }) {
  const [pool, setPool] = useState(() => [...sentences])
  const [deleted, setDeleted] = useState([])
  const [history, setHistory] = useState([])
  const completionSent = useRef(false)

  const snapshot = useMemo(
    () => computeState(pool, history),
    [pool, history],
  )

  useEffect(() => {
    if (!snapshot.done || !snapshot.rank || completionSent.current) return
    completionSent.current = true
    onComplete(snapshot.rank)
  }, [snapshot, onComplete])

  const maxC = estimateMaxComparisons(pool.length)
  const remaining = Math.max(0, maxC - history.length)

  const pick = (choice) => {
    if (snapshot.done) return
    setHistory((h) => [...h, choice])
  }

  const handleBack = () => {
    if (history.length === 0) return
    setHistory((h) => h.slice(0, -1))
  }

  const handleSkip = () => pick('skip')

  const removeFromPool = (text) => {
    completionSent.current = false
    setPool((p) => p.filter((s) => s !== text))
    setDeleted((d) => [...d, text])
    setHistory([])
  }

  const restore = (text) => {
    completionSent.current = false
    setDeleted((d) => d.filter((x) => x !== text))
    setPool((p) => [...p, text])
    setHistory([])
  }

  if (snapshot.done && snapshot.rank) {
    return null
  }

  const { compare } = snapshot
  if (!compare) return null

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-16 pt-8">
      {typeof onGoHome === 'function' ? (
        <button
          type="button"
          onClick={onGoHome}
          className="mb-6 text-sm text-[#a3a3a3] transition-colors hover:text-[#fafafa]"
        >
          ← Home
        </button>
      ) : null}
      <p className="mb-8 text-center text-sm text-[#a3a3a3]">
        About {remaining} comparisons remaining (estimate)
      </p>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="relative">
          <button
            type="button"
            className={`${cardBtn} w-full`}
            onClick={() => pick('left')}
          >
            {compare.left}
          </button>
          <button
            type="button"
            className="absolute right-2 top-2 rounded border border-[#404040] px-2 py-0.5 text-xs text-[#a3a3a3] hover:bg-[#262626]"
            aria-label="Remove left sentence"
            onClick={(e) => {
              e.stopPropagation()
              removeFromPool(compare.left)
            }}
          >
            ✕
          </button>
        </div>
        <div className="relative">
          <button
            type="button"
            className={`${cardBtn} w-full`}
            onClick={() => pick('right')}
          >
            {compare.right}
          </button>
          <button
            type="button"
            className="absolute right-2 top-2 rounded border border-[#404040] px-2 py-0.5 text-xs text-[#a3a3a3] hover:bg-[#262626]"
            aria-label="Remove right sentence"
            onClick={(e) => {
              e.stopPropagation()
              removeFromPool(compare.right)
            }}
          >
            ✕
          </button>
        </div>
      </div>

      <button
        type="button"
        className="mb-8 w-full text-center text-sm text-[#a3a3a3] underline-offset-2 hover:underline"
        onClick={handleSkip}
      >
        Too similar — skip
      </button>

      <div className="flex gap-3">
        <button
          type="button"
          className="rounded-lg border border-[#404040] px-4 py-2 text-sm hover:bg-[#1a1a1a]"
          onClick={handleBack}
          disabled={history.length === 0}
        >
          Back
        </button>
      </div>

      {deleted.length > 0 ? (
        <div className="mt-12 border-t border-[#262626] pt-8">
          <p className="mb-4 text-sm font-medium text-[#a3a3a3]">Removed</p>
          <ul className="space-y-2">
            {deleted.map((s) => (
              <li
                key={s}
                className="flex items-start justify-between gap-2 text-sm text-[#e5e5e5]"
              >
                <span className="flex-1">{s}</span>
                <button
                  type="button"
                  className="shrink-0 text-xs text-[#a3a3a3] underline"
                  onClick={() => restore(s)}
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
