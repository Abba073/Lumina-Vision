interface Props {
  label: string
  value: string | number
  sub?: string
}
export default function StatCard({ label, value, sub }: Props) {
  return (
    <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-800/80 to-slate-900/60 p-4 ring-1 ring-white/5 shadow-lg backdrop-blur-sm">
      <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide font-medium">{label}</p>
      <p className="text-2xl font-semibold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}
