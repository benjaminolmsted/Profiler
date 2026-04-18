/**
 * Interactive merge sort: yields pairwise comparisons; caller passes 'left', 'right', or 'skip' (skip = prefer left, deterministic tie-break).
 */

function* merge(left, right) {
  const out = []
  let i = 0
  let j = 0
  const l = [...left]
  const r = [...right]
  while (i < l.length && j < r.length) {
    const choice = yield { type: 'compare', left: l[i], right: r[j] }
    const pickLeft = choice === 'left' || choice === 'skip'
    if (pickLeft) out.push(l[i++])
    else out.push(r[j++])
  }
  out.push(...l.slice(i), ...r.slice(j))
  return out
}

export function* mergeSortYielding(arr) {
  if (arr.length <= 1) return arr
  const mid = Math.floor(arr.length / 2)
  const left = yield* mergeSortYielding(arr.slice(0, mid))
  const right = yield* mergeSortYielding(arr.slice(mid))
  return yield* merge(left, right)
}

/** Worst-case comparisons for merge-sort style merges (upper bound heuristic) */
export function estimateMaxComparisons(n) {
  if (n <= 1) return 0
  return n * Math.ceil(Math.log2(n))
}
