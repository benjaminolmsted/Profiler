export default function WelcomeScreen({
  email,
  setEmail,
  hasResume,
  canSubmit,
  onResume,
  onBeginFresh,
}) {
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
            onClick={onBeginFresh}
            className="w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start new survey
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!canSubmit}
          onClick={onBeginFresh}
          className="w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Begin
        </button>
      )}
    </div>
  )
}
