import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SCREEN } from './constants/screens'
import { useAnthropic } from './hooks/useAnthropic'
import {
  buildGuess1Prompt,
  buildGuess2Prompt,
  buildGuess3Prompt,
  buildGuess4Prompt,
  buildSentencesPrompt,
} from './prompts/anthropicPrompts'
import { parseSentenceLines } from './utils/parseSentences'
import { fallbackSentences } from './data/fallbackSentences'
import { SKIPPED_GUESS } from './constants/skippedGuess'
import WelcomeScreen from './components/WelcomeScreen'
import SurveyResultsScreen from './components/SurveyResultsScreen'
import LoadingScreen from './components/LoadingScreen'
import GuessScreen from './components/GuessScreen'
import PairwiseRanker from './components/PairwiseRanker'
import Profile from './components/Profile'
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

const SCREEN_SET = new Set(Object.values(SCREEN))

export default function App() {
  const { callAnthropic } = useAnthropic()
  const [retryKey, setRetryKey] = useState(0)
  const [currentScreen, setScreen] = useState(SCREEN.WELCOME)
  const [email, setEmail] = useState(() => readLastEmailPrefill())
  const [results, setResults] = useState({
    schwartz: null,
    bigfive: null,
    darktriad: null,
    ncs: null,
  })
  const [guesses, setGuesses] = useState([])
  const [sentences, setSentences] = useState([])
  const [rankedSentences, setRankedSentences] = useState([])
  const [paragraph, setParagraph] = useState('')
  const [loadError, setLoadError] = useState(null)

  const hasResume = useMemo(
    () => hasProfilerSnapshot(email),
    [email],
  )

  const canSubmitWelcome = useMemo(() => {
    const n = normalizeEmail(email)
    return n.length > 3 && n.includes('@')
  }, [email])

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
      results,
      guesses,
      sentences,
      rankedSentences,
      paragraph,
    })
  }, [
    email,
    currentScreen,
    results,
    guesses,
    sentences,
    rankedSentences,
    paragraph,
  ])

  const resume = useCallback(() => {
    const n = normalizeEmail(email)
    if (!n) return
    const data = loadProfilerSnapshot(n)
    if (!data) return
    const screen = SCREEN_SET.has(data.currentScreen)
      ? data.currentScreen
      : SCREEN.WELCOME
    setEmail(data.email ?? n)
    setScreen(screen)
    setResults({
      schwartz: null,
      bigfive: null,
      darktriad: null,
      ncs: null,
      ...(data.results ?? {}),
    })
    setGuesses(Array.isArray(data.guesses) ? data.guesses : [])
    setSentences(Array.isArray(data.sentences) ? data.sentences : [])
    setRankedSentences(
      Array.isArray(data.rankedSentences) ? data.rankedSentences : [],
    )
    setParagraph(typeof data.paragraph === 'string' ? data.paragraph : '')
    setLoadError(null)
  }, [email])

  const beginFresh = useCallback(() => {
    const n = normalizeEmail(email)
    if (!n) return
    clearProfilerSnapshot(n)
    setLoadError(null)
    setRetryKey(0)
    setResults({
      schwartz: null,
      bigfive: null,
      darktriad: null,
      ncs: null,
    })
    setGuesses([])
    setSentences([])
    setRankedSentences([])
    setParagraph('')
    setScreen(SCREEN.SCHWARTZ)
  }, [email])

  const retry = useCallback(() => {
    setLoadError(null)
    setRetryKey((k) => k + 1)
  }, [])

  const skipLoadingGuess1 = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => (prev.length >= 1 ? prev : [SKIPPED_GUESS]))
    setScreen(SCREEN.BIGFIVE)
  }, [])

  const skipLoadingGuess2 = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => {
      if (prev.length >= 2) return prev
      if (prev.length === 1) return [...prev, SKIPPED_GUESS]
      return [SKIPPED_GUESS, SKIPPED_GUESS]
    })
    setScreen(SCREEN.DARKTRIAD)
  }, [])

  const skipLoadingGuess3 = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => {
      if (prev.length >= 3) return prev
      const next = [...prev]
      while (next.length < 2) next.push(SKIPPED_GUESS)
      return [...next, SKIPPED_GUESS]
    })
    setScreen(SCREEN.NCS)
  }, [])

  const skipLoadingGuess4 = useCallback(() => {
    setLoadError(null)
    setGuesses((prev) => {
      if (prev.length >= 4) return prev
      const next = [...prev]
      while (next.length < 3) next.push(SKIPPED_GUESS)
      return [...next, SKIPPED_GUESS]
    })
    setSentences(fallbackSentences)
    setScreen(SCREEN.PAIRWISE)
  }, [])

  const skipLoadingSentences = useCallback(() => {
    setLoadError(null)
    setSentences(fallbackSentences)
    setScreen(SCREEN.PAIRWISE)
  }, [])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_GUESS_1) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const text = await callAnthropic(buildGuess1Prompt(r.schwartz))
        if (ac.signal.aborted) return
        setGuesses((prev) => {
          if (prev.length >= 1) return prev
          return [...prev, { statement: text, accuracy: null }]
        })
        setScreen(SCREEN.GUESS_1)
      } catch (e) {
        if (ac.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Request failed')
      }
    })()
    return () => ac.abort()
  }, [currentScreen, callAnthropic, retryKey])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_GUESS_2) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const g = guessesRef.current
        const text = await callAnthropic(
          buildGuess2Prompt({
            schwartz: r.schwartz,
            bigfive: r.bigfive,
            guesses: g,
          }),
        )
        if (ac.signal.aborted) return
        setGuesses((prev) => {
          if (prev.length >= 2) return prev
          return [...prev, { statement: text, accuracy: null }]
        })
        setScreen(SCREEN.GUESS_2)
      } catch (e) {
        if (ac.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Request failed')
      }
    })()
    return () => ac.abort()
  }, [currentScreen, callAnthropic, retryKey])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_GUESS_3) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const g = guessesRef.current
        const text = await callAnthropic(
          buildGuess3Prompt({
            schwartz: r.schwartz,
            bigfive: r.bigfive,
            darktriad: r.darktriad,
            guesses: g,
          }),
        )
        if (ac.signal.aborted) return
        setGuesses((prev) => {
          if (prev.length >= 3) return prev
          return [...prev, { statement: text, accuracy: null }]
        })
        setScreen(SCREEN.GUESS_3)
      } catch (e) {
        if (ac.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Request failed')
      }
    })()
    return () => ac.abort()
  }, [currentScreen, callAnthropic, retryKey])

  useEffect(() => {
    if (currentScreen !== SCREEN.LOADING_GUESS_4) return
    const ac = new AbortController()
    ;(async () => {
      try {
        const r = resultsRef.current
        const g = guessesRef.current
        const text = await callAnthropic(
          buildGuess4Prompt({
            schwartz: r.schwartz,
            bigfive: r.bigfive,
            darktriad: r.darktriad,
            ncs: r.ncs,
            guesses: g,
          }),
        )
        if (ac.signal.aborted) return
        setGuesses((prev) => {
          if (prev.length >= 4) return prev
          return [...prev, { statement: text, accuracy: null }]
        })
        setScreen(SCREEN.GUESS_4)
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
        const text = await callAnthropic(
          buildSentencesPrompt({
            schwartz: r.schwartz,
            bigfive: r.bigfive,
            darktriad: r.darktriad,
            ncs: r.ncs,
            guesses: g,
          }),
        )
        if (ac.signal.aborted) return
        const lines = parseSentenceLines(text)
        if (lines.length === 0) {
          setLoadError('No sentences returned. Try again.')
          return
        }
        setSentences(lines)
        setScreen(SCREEN.PAIRWISE)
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

      {currentScreen === SCREEN.SCHWARTZ && (
        <SchwartzSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setResults((r) => ({ ...r, schwartz: scores }))
            setScreen(SCREEN.RESULTS_SCHWARTZ)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_SCHWARTZ && results.schwartz && (
        <SurveyResultsScreen
          title="Schwartz Values"
          kind="schwartz"
          data={results.schwartz}
          onContinue={() => {
            setLoadError(null)
            setScreen(SCREEN.LOADING_GUESS_1)
          }}
        />
      )}

      {currentScreen === SCREEN.LOADING_GUESS_1 &&
        renderLoad('reading', {
          onNext: skipLoadingGuess1,
          label: 'Go to next survey',
        })}

      {currentScreen === SCREEN.GUESS_1 && guesses[0]?.statement && (
        <GuessScreen
          key="guess-1"
          statement={guesses[0].statement}
          onComplete={(accuracy) => {
            setGuesses((prev) => {
              const next = [...prev]
              next[0] = { ...next[0], accuracy }
              return next
            })
            setScreen(SCREEN.BIGFIVE)
          }}
        />
      )}

      {currentScreen === SCREEN.BIGFIVE && (
        <BigFiveSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setResults((r) => ({ ...r, bigfive: scores }))
            setScreen(SCREEN.RESULTS_BIGFIVE)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_BIGFIVE && results.bigfive && (
        <SurveyResultsScreen
          title="Big Five"
          kind="bigfive"
          data={results.bigfive}
          onContinue={() => {
            setLoadError(null)
            setScreen(SCREEN.LOADING_GUESS_2)
          }}
        />
      )}

      {currentScreen === SCREEN.LOADING_GUESS_2 &&
        renderLoad('reading', {
          onNext: skipLoadingGuess2,
          label: 'Go to next survey',
        })}

      {currentScreen === SCREEN.GUESS_2 && guesses[1]?.statement && (
        <GuessScreen
          key="guess-2"
          statement={guesses[1].statement}
          onComplete={(accuracy) => {
            setGuesses((prev) => {
              const next = [...prev]
              next[1] = { ...next[1], accuracy }
              return next
            })
            setScreen(SCREEN.DARKTRIAD)
          }}
        />
      )}

      {currentScreen === SCREEN.DARKTRIAD && (
        <DarkTriadSurvey
          onComplete={(scores) => {
            setLoadError(null)
            setResults((r) => ({ ...r, darktriad: scores }))
            setScreen(SCREEN.RESULTS_DARKTRIAD)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_DARKTRIAD && results.darktriad && (
        <SurveyResultsScreen
          title="Dark Triad"
          kind="darktriad"
          data={results.darktriad}
          onContinue={() => {
            setLoadError(null)
            setScreen(SCREEN.LOADING_GUESS_3)
          }}
        />
      )}

      {currentScreen === SCREEN.LOADING_GUESS_3 &&
        renderLoad('reading', {
          onNext: skipLoadingGuess3,
          label: 'Go to next survey',
        })}

      {currentScreen === SCREEN.GUESS_3 && guesses[2]?.statement && (
        <GuessScreen
          key="guess-3"
          statement={guesses[2].statement}
          onComplete={(accuracy) => {
            setGuesses((prev) => {
              const next = [...prev]
              next[2] = { ...next[2], accuracy }
              return next
            })
            setScreen(SCREEN.NCS)
          }}
        />
      )}

      {currentScreen === SCREEN.NCS && (
        <NCSSurvey
          onComplete={(score) => {
            setLoadError(null)
            setResults((r) => ({ ...r, ncs: score }))
            setScreen(SCREEN.RESULTS_NCS)
          }}
        />
      )}

      {currentScreen === SCREEN.RESULTS_NCS && typeof results.ncs === 'number' && (
        <SurveyResultsScreen
          title="Need for Cognition"
          kind="ncs"
          data={results.ncs}
          onContinue={() => {
            setLoadError(null)
            setScreen(SCREEN.LOADING_GUESS_4)
          }}
        />
      )}

      {currentScreen === SCREEN.LOADING_GUESS_4 &&
        renderLoad('reading', {
          onNext: skipLoadingGuess4,
          label: 'Continue to ranking',
        })}

      {currentScreen === SCREEN.GUESS_4 && guesses[3]?.statement && (
        <GuessScreen
          key="guess-4"
          statement={guesses[3].statement}
          onComplete={(accuracy) => {
            setGuesses((prev) => {
              const next = [...prev]
              next[3] = { ...next[3], accuracy }
              return next
            })
            setLoadError(null)
            setScreen(SCREEN.LOADING_SENTENCES)
          }}
        />
      )}

      {currentScreen === SCREEN.LOADING_SENTENCES &&
        renderLoad('building', {
          onNext: skipLoadingSentences,
          label: 'Continue with placeholder sentences',
        })}

      {currentScreen === SCREEN.PAIRWISE && sentences.length > 0 && (
        <PairwiseRanker
          sentences={sentences}
          onComplete={(ranked) => {
            setRankedSentences(ranked)
            setScreen(SCREEN.PROFILE)
          }}
        />
      )}

      {currentScreen === SCREEN.PROFILE && (
        <Profile
          results={results}
          guesses={guesses}
          rankedSentences={rankedSentences}
          paragraph={paragraph}
          setParagraph={setParagraph}
          callAnthropic={callAnthropic}
        />
      )}
    </div>
  )
}
