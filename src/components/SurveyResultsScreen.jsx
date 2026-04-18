import ScoreBarRow from './ScoreBarRow'

export default function SurveyResultsScreen({ title, kind, data, onContinue }) {
  return (
    <div className="mx-auto w-full max-w-[400px] px-4 pb-16 pt-10">
      <h2 className="mb-2 text-xl font-medium text-[#fafafa]">{title}</h2>
      <p className="mb-8 text-sm font-normal text-[#a3a3a3]">
        Your scores so far. Continue when you are ready.
      </p>

      {kind === 'schwartz' &&
        data &&
        Object.entries(data).map(([k, v]) => (
          <ScoreBarRow key={k} label={k} value={v} max={6} />
        ))}

      {kind === 'bigfive' &&
        data &&
        Object.entries(data).map(([k, v]) => (
          <ScoreBarRow key={k} label={k} value={v} max={5} />
        ))}

      {kind === 'darktriad' &&
        data &&
        Object.entries(data).map(([k, v]) => (
          <ScoreBarRow key={k} label={k} value={v} max={9} />
        ))}

      {kind === 'ncs' && typeof data === 'number' && (
        <ScoreBarRow label="Need for Cognition (mean)" value={data} max={9} />
      )}

      <button
        type="button"
        className="mt-10 w-full rounded-lg border border-[#404040] bg-[#141414] py-3 text-sm font-medium text-[#fafafa] transition-colors hover:bg-[#1f1f1f]"
        onClick={onContinue}
      >
        Continue
      </button>
    </div>
  )
}
