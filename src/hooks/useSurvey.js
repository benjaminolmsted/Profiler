import { useMemo } from 'react'

/** Progress fraction 0–1 for current index in a survey */
export function useSurveyProgress(index, total) {
  return useMemo(() => {
    if (total <= 0) return 0
    return (index + 1) / total
  }, [index, total])
}
