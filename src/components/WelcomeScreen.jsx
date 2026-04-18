export default function WelcomeScreen({ email, setEmail, onBegin }) {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[560px] flex-col justify-center px-4 pb-16 pt-12">
      <h1 className="mb-4 text-2xl font-medium leading-tight text-[#fafafa]">
        Profiler
      </h1>
      <p className="mb-10 text-base font-normal leading-relaxed text-[#a3a3a3]">
        A series of questions that will try to know you. Takes about 20 minutes.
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
      <button
        type="button"
        onClick={onBegin}
        className="w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f]"
      >
        Begin
      </button>
    </div>
  )
}
