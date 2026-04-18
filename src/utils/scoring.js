/** @param {number[]} answers 0-based index, values 1-6 */
export function scoreSchwartz(answers) {
  const avg = (oneBasedQs) => {
    const idxs = oneBasedQs.map((q) => q - 1)
    const sum = idxs.reduce((s, i) => s + answers[i], 0)
    return sum / idxs.length
  }
  return {
    'Self-Direction': avg([1, 11, 34]),
    Stimulation: avg([6, 15, 30]),
    Hedonism: avg([10, 21, 26, 37]),
    Achievement: avg([4, 13, 24, 32]),
    Power: avg([2, 17, 39]),
    Security: avg([5, 14, 31, 35]),
    Conformity: avg([7, 16, 28, 36]),
    Tradition: avg([9, 20, 25, 38]),
    Benevolence: avg([12, 18, 27, 33]),
    Universalism: avg([3, 8, 19, 22, 23, 29, 40]),
  }
}

/** BFI-10: answers length 10, scale 1-5. Reverse 1-based items 1,3,4,5,7 */
export function scoreBigFive(answers) {
  const rev = new Set([0, 2, 3, 4, 6])
  const v = answers.map((a, i) => (rev.has(i) ? 6 - a : a))
  const pair = (a, b) => (v[a] + v[b]) / 2
  return {
    Extraversion: pair(0, 5),
    Agreeableness: pair(1, 6),
    Conscientiousness: pair(2, 7),
    Neuroticism: pair(3, 8),
    Openness: pair(4, 9),
  }
}

/** Dirty Dozen: 12 items, scale 1-9 */
export function scoreDarkTriad(answers) {
  const avg = (idxs) => idxs.reduce((s, i) => s + answers[i], 0) / idxs.length
  return {
    Machiavellianism: avg([0, 4, 7, 11]),
    Narcissism: avg([2, 6, 9, 10]),
    Psychopathy: avg([1, 3, 5, 8]),
  }
}

/** NCS-18: reverse 1-based items 3,4,5,7,8,9,12,16,17 -> indices 2,3,4,6,7,8,11,15,16 */
export function scoreNcs(answers) {
  const rev = new Set([2, 3, 4, 6, 7, 8, 11, 15, 16])
  const v = answers.map((a, i) => (rev.has(i) ? 10 - a : a))
  return v.reduce((s, x) => s + x, 0) / v.length
}
