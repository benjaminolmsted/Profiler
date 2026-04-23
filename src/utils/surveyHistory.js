/** Append-only runs per survey type (oldest → newest). */
export const EMPTY_SURVEY_HISTORY = {
  schwartz: [],
  bigfive: [],
  darktriad: [],
  ncs: [],
}

/**
 * @param {typeof EMPTY_SURVEY_HISTORY} sh
 * @returns {{ schwartz: object|null, bigfive: object|null, darktriad: object|null, ncs: number|null }}
 */
export function getLatestResults(sh) {
  if (!sh || typeof sh !== 'object') {
    return { schwartz: null, bigfive: null, darktriad: null, ncs: null }
  }
  return {
    schwartz: sh.schwartz?.at(-1)?.data ?? null,
    bigfive: sh.bigfive?.at(-1)?.data ?? null,
    darktriad: sh.darktriad?.at(-1)?.data ?? null,
    ncs: typeof sh.ncs?.at(-1)?.data === 'number' ? sh.ncs.at(-1).data : null,
  }
}

/** @param {'schwartz'|'bigfive'|'darktriad'|'ncs'} kind */
export function appendSurveyRun(prev, kind, data) {
  const savedAt = new Date().toISOString()
  const entry = { data, savedAt }
  return {
    ...prev,
    [kind]: [...(prev[kind] ?? []), entry],
  }
}

/**
 * Migrate legacy snapshot `{ schwartz, bigfive, ... }` into append-only history.
 * @param {{ schwartz?: object, bigfive?: object, darktriad?: object, ncs?: number }|null} results
 */
export function migrateLegacyResultsToSurveyHistory(results) {
  const h = {
    schwartz: [],
    bigfive: [],
    darktriad: [],
    ncs: [],
  }
  if (!results) return h
  const iso = new Date(0).toISOString()
  if (results.schwartz)
    h.schwartz = [{ data: results.schwartz, savedAt: iso }]
  if (results.bigfive) h.bigfive = [{ data: results.bigfive, savedAt: iso }]
  if (results.darktriad)
    h.darktriad = [{ data: results.darktriad, savedAt: iso }]
  if (typeof results.ncs === 'number')
    h.ncs = [{ data: results.ncs, savedAt: iso }]
  return h
}
