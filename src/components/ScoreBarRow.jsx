export default function ScoreBarRow({ label, value, max }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between text-xs font-normal text-[#a3a3a3]">
        <span>{label}</span>
        <span>{typeof value === 'number' ? value.toFixed(2) : '—'}</span>
      </div>
      <div className="h-[3px] w-full bg-[#262626]">
        <div
          className="h-[3px] bg-[#e5e5e5] transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
