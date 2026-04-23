import { useEffect, useState } from 'react'

export default function WelcomeScreen({
  email,
  setEmail,
  hasResume,
  canSubmit,
  onResume,
  onBeginFresh,
}) {
  const [confirmFreshOpen, setConfirmFreshOpen] = useState(false)

  useEffect(() => {
    if (!confirmFreshOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setConfirmFreshOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [confirmFreshOpen])

  const requestBeginFresh = () => {
    if (!canSubmit) return
    setConfirmFreshOpen(true)
  }

  const confirmBeginFresh = () => {
    setConfirmFreshOpen(false)
    onBeginFresh()
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[560px] flex-col justify-center px-4 pb-16 pt-12">
      <h1 className="mb-4 text-2xl font-medium leading-tight text-[#fafafa]">
        Profiler
      </h1>
      <p className="mb-10 text-base font-normal leading-relaxed text-[#a3a3a3]">
        A series of questions that will try to know you. Takes about 20 minutes.
        Progress is saved in this browser for the email you enter.
      </p>
      <label className="mb-2 block text-sm font-medium text-[#a3a3a3]">
        Email
      </label>
      <input
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mb-8 w-full rounded-lg border border-[#404040] bg-[#0a0a0a] px-3 py-2.5 text-[#fafafa] outline-none focus:border-[#737373]"
        placeholder="you@example.com"
      />
      {hasResume ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={onResume}
            className="w-full rounded-lg border border-[#404040] bg-[#fafafa] py-3 text-sm font-medium text-[#111] transition-colors hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Resume where you left off
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={requestBeginFresh}
            className="w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Begin Fresh
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!canSubmit}
          onClick={requestBeginFresh}
          className="w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Begin
        </button>
      )}

      {confirmFreshOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="presentation"
          onClick={() => setConfirmFreshOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="begin-fresh-title"
            className="w-full max-w-[400px] rounded-[10px] border border-[#404040] bg-[#141414] p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="begin-fresh-title"
              className="mb-2 text-lg font-medium text-[#fafafa]"
            >
              Begin Fresh?
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-[#a3a3a3]">
              This removes saved progress for this email in this browser. You
              cannot undo this.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="rounded-lg border border-[#404040] bg-[#0a0a0a] px-4 py-2 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1a1a1a]"
                onClick={() => setConfirmFreshOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-lg border border-[#525252] bg-[#fafafa] px-4 py-2 text-sm font-medium text-[#111] transition-colors hover:bg-[#e5e5e5]"
                onClick={confirmBeginFresh}
              >
                Begin Fresh
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
