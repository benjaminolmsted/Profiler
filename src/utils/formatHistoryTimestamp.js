/** Legacy snapshots used epoch when no timestamp was stored. */
function isMissingOrEpoch(iso) {
  if (iso == null || String(iso).trim() === '') return true
  const t = new Date(iso)
  if (Number.isNaN(t.getTime())) return true
  if (t.getTime() === 0) return true
  return false
}

export function formatHistoryTimestamp(iso) {
  try {
    if (isMissingOrEpoch(iso)) return 'date: unknown'
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return 'date: unknown'
  }
}
