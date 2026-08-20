export default function SummaryCard({ label, value, icon: Icon, tone = 'default', hint }) {
  const tones = {
    default: 'bg-white text-slate-900',
    positive: 'bg-white text-emerald-600',
    negative: 'bg-white text-rose-600',
    brand: 'bg-slate-900 text-white',
  }
  const iconTones = {
    default: 'bg-indigo-50 text-indigo-600',
    positive: 'bg-emerald-50 text-emerald-600',
    negative: 'bg-rose-50 text-rose-600',
    brand: 'bg-white/10 text-white',
  }

  return (
    <div
      className={`rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start justify-between hover:shadow-md transition-shadow ${tones[tone]}`}
    >
      <div>
        <p className={`text-xs font-medium uppercase tracking-wide ${tone === 'brand' ? 'text-white/60' : 'text-slate-400'}`}>
          {label}
        </p>
        <p className="text-2xl font-bold mt-2">{value}</p>
        {hint && (
          <p className={`text-xs mt-1 ${tone === 'brand' ? 'text-white/50' : 'text-slate-400'}`}>{hint}</p>
        )}
      </div>
      {Icon && (
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconTones[tone]}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  )
}
