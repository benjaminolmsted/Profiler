import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SCREEN } from './constants/screens'
import { useAnthropic } from './hooks/useAnthropic'
import {
  buildIncrementalGuessPrompt,
  buildSentencesPrompt,
} from './prompts/anthropicPrompts'
import { parseSentenceLines } from './utils/parseSentences'
import { fallbackSentences } from './data/fallbackSentences'
import { SKIPPED_GUESS } from './constants/skippedGuess'
import WelcomeScreen from './components/WelcomeScreen'
import HomeScreen from './components/HomeScreen'
import SurveyResultsScreen from './components/SurveyResultsScreen'
import LoadingScreen from './components/LoadingScreen'
import GuessScreen from './components/GuessScreen'
import PairwiseRanker from './components/PairwiseRanker'
import SchwartzSurvey from './components/surveys/SchwartzSurvey'
import BigFiveSurvey from './components/surveys/BigFiveSurvey'
import DarkTriadSurvey from './components/surveys/DarkTriadSurvey'
import NCSSurvey from './components/surveys/NCSSurvey'
import {
  clearProfilerSnapshot,
  hasProfilerSnapshot,
  loadProfilerSnapshot,
  normalizeEmail,
  readLastEmailPrefill,
  saveProfilerSnapshot,
} from './utils/profileStorage'
import { canAppendGuess } from './utils/guessFlow'
import { appendSurveyRun, getLatestResults } from './utils/surveyHistory'
import { migrateProfilerSnapshotData } from './utils/migrateProfilerSnapshot'

export default function App() {
  const { callAnthropic } = useAnthropic()
  const [retryKey, setRetryKey] = useState(0)
  const [currentScreen, setScreen] = useState(SCREEN.WELCOME)
  const [email, setEmail] = useState(() => readLastEmailPrefill())
  const [surveyHistory, setSurveyHistory] = useState(() => ({
    schwartz: [],
    bigfive: [],
    darktriad: [],
    ncs: [],
  }))
  const results = useMemo(
    () => getLatestResults(surveyHistory),
    [surveyHistory],
  )
  const [guesses, setGuesses] = useState([])
  /** Each sentence API run (append-only); derived `sentences` is latest run. */
  const [sentenceGenerations, setSentenceGenerations] = useState([])
  const sentences = useMemo(
    () =>
      sentenceGenerations.length > 0
        ? sentenceGenerations[sentenceGenerations.length - 1].lines
        : [],
    [sentenceGenerations],
  )
  const [rankedSentences, setRankedSentences] = useState([])
  /** Newest first: pairwise completions + superseded rankings when sentence set changes. */
  const [rankedSentencesHistory, setRankedSentencesHistory] = useState([])
  /** Append-only paragraph generations (oldest → newest). */
  const [paragraphSegments, setParagraphSegments] = useState([])
  const paragraph = useMemo(() => {
    const last = paragraphSegments.at(-1)
    return typeof last?.text === 'string' ? last.text : ''
  }, [paragraphSegments])
  const [loadError, setLoadError] = useState(null)
  /** Intent: after sentence API load, open pairwise (Regenerate) vs home (first Generate). */
  const [goPairwiseAfterSentenceLoad, setGoPairwiseAfterSentenceLoad] =
    useState(false)

  const rankedSentencesRef = useRef(rankedSentences)
  const goPairwiseAfterSentenceLoadRef = useRef(false)
  /** After retaking a survey, results "Continue" goes home instead of loading a new guess. */
  const returnHomeAfterSurveyResultsRef = useRef(false)

  useEffect(() => {
    rankedSentencesRef.current = rankedSentences
  }, [rankedSentences])

  useEffect(() => {
    goPairwiseAfterSentenceLoadRef.current = goPairwiseAfterSentenceLoad
  }, [goPairwiseAfterSentenceLoad])

  const hasResume = useMemo(
    () => hasProfilerSnapshot(email),
    [email],
  )

  const canSubmitWelcome = useMemo(() => {
    const n = normalizeEmail(email)
    return n.length > 3 && n.includes('@')
  }, [email])

  const canGenerateGuess = useMemo(
    () => canAppendGuess(results, guesses),
    [results, guesses],
  )

  const guessesRef = useRef(guesses)
  const resultsRef = useRef(results)

  useEffect(() => {
    guessesRef.current = guesses
  }, [guesses])

  useEffect(() => {
    resultsRef.current = results
  }, [results])

  useEffect(() => {
    const n = normalizeEmail(email)
    if (!n) return
    if (currentScreen === SCREEN.WELCOME) return
    saveProfilerSnapshot(n, {
      currentScreen,
      surveyHistory,
      results,
      guesses,
      sentenceGenerations,
      sentences,
      rankedSentences,
      rankedSentencesHistory,
      paragraphSegments,
      paragraph,
    })
  }, [
    email,
    currentScreen,
    surveyHistory,
    results,
    guesses,
    sentenceGenerations,
    sentences,
    rankedSentences,
    rankedSentencesHistory,
    paragraphSegments,
    paragraph,
  ])

  const resume = useCallback(() => {
    const n = normalizeEmail(email)
    if (!n) return
    const data = loadProfilerSnapshot(n)
    if (!data) return
    setEmail(data.email ?? n)
    setScreen(SCREEN.HOME)
    const migrated = migrateProfilerSnapshotData(data)
    setSurveyHistory(migrated.surveyHistory)
    setGuesses(Array.isArray(data.guesses) ? data.guesses : [])
    setSentenceGenerations(migrated.sentenceGenerations)
    setRankedSentences(migrated.rankedSentences)
    setRankedSentencesHistory(migrated.rankedSentencesHistory)
    setParagraphSegments(migrated.paragraphSegments)
    setGoPairwiseAfterSentenceLoad(false)
    returnHomeAfterSurveyResultsRef.current = false
    setLoadError(null)
  }, [email])

  const goHome = useCallback(() => {
    setLoadError(null)
    returnHomeAfterSurveyResultsRef.current = false
    setScreen(SCREEN.HOME)
  }, [])

  const continueFromSurveyResults = useCallback(() => {
    setLoadError(null)
    if (returnHomeAfterSurveyResultsRef.current) {
      returnHomeAfterSurveyResultsRef.current = false
      setScreen(SCREEN.HOME)
    } else {
      setScreen(SCREEN.LOADING_GUESS)
    }
  }, [])

  const takeSurvey = useCallback((kind) => {
    setLoadError(null)
    returnHomeAfterSurveyResultsRef.current = false
    const next =
      kind === 'schwartz'
        ? SCREEN.SCHWARTZ
        : kind === 'bigfive'
          ? SCREEN.BIGFIVE
          : kind === 'darktriad'
            ? SCREEN.DARKTRIAD
            : SCREEN.NCS
    setScreen(next)
  }, [])

  /** Re-open survey; previous runs remain in surveyHistory (append-only). */
  const retakeSurvey = useCallback((kind) => {
    setLoadError(null)
    returnHomeAfterSurveyResultsRef.current = true
    switch (kind) {
      case 'schwartz':
        setScreen(SCREEN.SCHWARTZ)
        break
      case 'bigfive':
        setScreen(SCREEN.BIGFIVE)
        break
      case 'darktriad':
        setScreen(SCREEN.DARKTRIAD)
        break
      case 'ncs':
        setScreen(SCREEN.NCS)
        break
      default:
        break
    }
  }, [])

  const beginFresh = useCallback(() => {
    const n = normalizeEmail(email)
    if (!n) return
    clearProfilerSnapshot(n)
    setLoadError(null)
    setRetryKey(0)
    setGoPairwiseAfterSentenceLoad(false)
    returnHomeAfterSurveyResultsRef.current = false
    setSurveyHistory({
      schwartz: [],
      bigfive: [],
      darktriad: [],
      ncs: [],
    })
    setGuesses([])
    setSentenceGenerations([])
    setRankedSentences([])
    setRankedSentencesHistory([])
    setParagraphSegments([])
    setScreen(SCREEN.HOME)
  }, [email])

  const retry = useCallback(() => {
    setLoadError(null)
    setRetryKey((k) => k + 1)
  }, [])

  /** One placeholder guess row (does not replace existing rated rows). */
  const skipLoadingGuess = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => [...prev, SKIPPED_GUESS])
    setScreen(SCREEN.HOME)
  }, [])

  const skipLoadingSentences = useCallback(() => {
    setLoadError(null)
    setGoPairwiseAfterSentenceLoad(false)
    if (rankedSentences.length > 0) {
      setRankedSentencesHistory((h) => [
        {
          order: [...rankedSentences],
          savedAt: new Date().toISOString(),
          kind: 'superseded',
        },
        ...h,
      ])
      setRankedSentences([])
    }
    setSentenceGenerations((g) => [
      ...g,
      {
        lines: fallbackSentences,
        savedAt: new Date().toISOString(),
      },
    ])
    setScreen(SCREEN.HOME)
  }, [rankedSentences])

  const startSentenceGeneration = useCallback((goToPairwiseAfterLoad = false) => {
    setLoadError(null)
    setGoPairwiseAfterSentenceLoad(goToPairwiseAfterLoad)
    setRetryKey((k) => k + 1)
    setScreen(SCREEN.LOADING_SENTENCES)
  }, [])

  /** Append-only: each generation is a new segment (no overwriting). */
  const commitParagraph = useCallback((next) => {
    const nextStr = typeof next === 'string' ? next : ''
    setParagraphSegments((s) => [
      ...s,
      { text: nextStr, savedAt: new Date().toISOString() },
    ])
  }, [])

  const startGuessGenerationFromHome = useCallback(() => {
    if (!canAppendGuess(results, guesses)) return
    setLoadError(null)
    setRetryKey((k) => k + 1)
    setScreen(SCREEN.LOADING_GUESS)
  }, [results, guesses])

  /** Drop unrated tail, then loading will append a new statement (does not remove rated rows). */
  const regeneratePendingGuess = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => {
      if (prev.length === 0) return prev
      const last = prev[prev.length - 1]
      if (typeof last?.accuracy === 'number') return prev
      return prev.slice(0, -1)
    })
    setRetryKey((k) => k + 1)
    setScreen(SCREEN.LOADING_GUESS)
  }, [])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_GUESS) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const prior = guessesRef.current.filter(
          (x) => x && typeof x.accuracy === 'number',
        )
        const text = await callAnthropic(
          buildIncrementalGuessPrompt(r, prior),
        )
        if (ac.signal.aborted) return
        setGuesses((prev) => [...prev, { statement: text, accuracy: null }])
        setScreen(SCREEN.GUESS)
      } catch (e) {
        if (ac.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Request failed')
      }
    })()
    return () => ac.abort()
  }, [currentScreen, callAnthropic, retryKey])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_SENTENCES) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const g = guessesRef.current
        const rated = g.filter((x) => typeof x?.accuracy === 'number')
        const text = await callAnthropic(
          buildSentencesPrompt({
            schwartz: r.schwartz,
            bigfive: r.bigfive,
            darktriad: r.darktriad,
            ncs: r.ncs,
            guesses: rated,
          }),
        )
        if (ac.signal.aborted) return
        const lines = parseSentenceLines(text)
        if (lines.length === 0) {
          setLoadError('No sentences returned. Try again.')
          return
        }
        const prevRanked = rankedSentencesRef.current
        if (prevRanked.length > 0) {
          setRankedSentencesHistory((h) => [
            {
              order: [...prevRanked],
              savedAt: new Date().toISOString(),
              kind: 'superseded',
            },
            ...h,
          ])
          setRankedSentences([])
        }
        setSentenceGenerations((g) => [
          ...g,
          { lines, savedAt: new Date().toISOString() },
        ])
        const next = goPairwiseAfterSentenceLoadRef.current
          ? SCREEN.PAIRWISE
          : SCREEN.HOME
        setGoPairwiseAfterSentenceLoad(false)
        setScreen(next)
      } catch (e) {
        if (ac.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Request failed')
      }
    })()
    return () => ac.abort()
  }, [currentScreen, callAnthropic, retryKey])

  const renderLoad = (variant, skip) => (
    <div className="mx-auto w-full max-w-[560px] px-4 pt-8">
      {loadError ? (
        <div className="rounded-[10px] border border-[#404040] bg-[#141414] p-4 text-sm text-[#e5e5e5]">
          <p className="mb-4">{loadError}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className="rounded-lg border border-[#404040] px-4 py-2 text-sm hover:bg-[#1a1a1a]"
              onClick={retry}
            >
              Retry
            </button>
            {skip?.onNext ? (
              <button
                type="button"
                className="rounded-lg border border-[#404040] px-4 py-2 text-sm hover:bg-[#1a1a1a]"
                onClick={skip.onNext}
              >
                {skip.label}
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <LoadingScreen variant={variant} />
      )}
    </div>
  )

  return (
    <div className="min-h-svh">
      {currentScreen === SCREEN.WELCOME && (
        <WelcomeScreen
          email={email}
          setEmail={setEmail}
          hasResume={hasResume}
          canSubmit={canSubmitWelcome}
          onResume={resume}
          onBeginFresh={beginFresh}
        />
      )}

      {currentScreen === SCREEN.HOME && (
        <HomeScreen
          results={results}
          surveyHistory={surveyHistory}
          guesses={guesses}
          sentences={sentences}
          sentenceGenerations={sentenceGenerations}
          rankedSentences={rankedSentences}
          setRankedSentences={setRankedSentences}
          rankedSentencesHistory={rankedSentencesHistory}
          paragraph={paragraph}
          commitParagraph={commitParagraph}
          paragraphSegments={paragraphSegments}
          callAnthropic={callAnthropic}
          onTakeSurvey={takeSurvey}
          onRetakeSurvey={retakeSurvey}
          canGenerateGuess={canGenerateGuess}
          onGenerateGuess={startGuessGenerationFromHome}
          onGenerateSentences={startSentenceGeneration}
          onContinuePairwise={() => {
            setLoadError(null)
            setScreen(SCREEN.PAIRWISE)
          }}
        />
      )}

      {currentScreen === SCREEN.SCHWARTZ && (
        <SchwartzSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setSurveyHistory((h) => appendSurveyRun(h, 'schwartz', scores))
            setScreen(SCREEN.RESULTS_SCHWARTZ)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_SCHWARTZ && results.schwartz && (
        <SurveyResultsScreen
          title="Schwartz Values"
          kind="schwartz"
          data={results.schwartz}
          onContinue={continueFromSurveyResults}
        />
      )}

      {currentScreen === SCREEN.LOADING_GUESS &&
        renderLoad('reading', {
          onNext: skipLoadingGuess,
          label: 'Skip to home',
        })}

      {currentScreen === SCREEN.GUESS &&
        guesses.length > 0 &&
        guesses[guesses.length - 1]?.statement && (
          <GuessScreen
            key={`guess-${guesses.length - 1}-${guesses[guesses.length - 1].statement}`}
            statement={guesses[guesses.length - 1].statement}
            onGuessAgain={regeneratePendingGuess}
            continueLabel="Continue to home"
            onComplete={(accuracy) => {
              setGuesses((prev) => {
                const next = [...prev]
                const i = next.length - 1
                next[i] = { ...next[i], accuracy }
                return next
              })
              setLoadError(null)
              setScreen(SCREEN.HOME)
            }}
          />
        )}

      {currentScreen === SCREEN.BIGFIVE && (
        <BigFiveSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setSurveyHistory((h) => appendSurveyRun(h, 'bigfive', scores))
            setScreen(SCREEN.RESULTS_BIGFIVE)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_BIGFIVE && results.bigfive && (
        <SurveyResultsScreen
          title="Big Five"
          kind="bigfive"
          data={results.bigfive}
          onContinue={continueFromSurveyResults}
        />
      )}

      {currentScreen === SCREEN.DARKTRIAD && (
        <DarkTriadSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setSurveyHistory((h) => appendSurveyRun(h, 'darktriad', scores))
            setScreen(SCREEN.RESULTS_DARKTRIAD)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_DARKTRIAD && results.darktriad && (
        <SurveyResultsScreen
          title="Dark Triad"
          kind="darktriad"
          data={results.darktriad}
          onContinue={continueFromSurveyResults}
        />
      )}

      {currentScreen === SCREEN.NCS && (
        <NCSSurvey
          onComplete={(score) => {
            setLoadError(null)
            setSurveyHistory((h) => appendSurveyRun(h, 'ncs', score))
            setScreen(SCREEN.RESULTS_NCS)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_NCS && typeof results.ncs === 'number' && (
        <SurveyResultsScreen
          title="Need for Cognition"
          kind="ncs"
          data={results.ncs}
          onContinue={continueFromSurveyResults}
        />
      )}

      {currentScreen === SCREEN.LOADING_SENTENCES &&
        renderLoad('building', {
          onNext: skipLoadingSentences,
          label: 'Continue with placeholder sentences',
        })}

      {currentScreen === SCREEN.PAIRWISE && sentences.length > 0 && (
        <PairwiseRanker
          key={sentences.join('\u0000')}
          sentences={sentences}
          onGoHome={goHome}
          onComplete={(ranked) => {
            setRankedSentencesHistory((h) => [
              {
                order: [...ranked],
                savedAt: new Date().toISOString(),
                kind: 'pairwise',
              },
              ...h,
            ])
            setRankedSentences(ranked)
            setScreen(SCREEN.HOME)
          }}
        />
      )}
    </div>
  )
}
