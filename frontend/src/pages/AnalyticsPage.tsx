const HOURLY = [12, 19, 8, 24, 31, 18, 27, 35, 22, 41, 38, 29, 44, 37, 52, 48, 33, 29, 38, 55, 61, 47, 39, 28]
const TOP_CONTRACTS = [
  { addr: 'CAQK...RWA1', events: 8241, type: 'RWA Token', pct: 94 },
  { addr: 'CBDL...SWAP', events: 4812, type: 'SDEX Router', pct: 55 },
  { addr: 'CCYL...LEND', events: 3109, type: 'Lending Pool', pct: 36 },
  { addr: 'CDNL...GOV',  events: 1842, type: 'Governance', pct: 21 },
  { addr: 'CENM...PAY',  events: 1244, type: 'Disbursement', pct: 14 },
]
const TOPIC_DIST = [
  { topic: 'transfer', count: 12849, color: 'bg-sky-500' },
  { topic: 'mint',     count: 4201,  color: 'bg-emerald-500' },
  { topic: 'burn',     count: 1832,  color: 'bg-red-500' },
  { topic: 'swap',     count: 3411,  color: 'bg-amber-400' },
  { topic: 'other',    count: 2955,  color: 'bg-white/20' },
]
const totalTopics = TOPIC_DIST.reduce((s, t) => s + t.count, 0)
const maxHourly = Math.max(...HOURLY)

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white mb-1">Analytics</h1>
        <p className="text-sm text-white/40">Event volume and distribution across the Stellar network — last 24 hours</p>
      </div>

      {/* Hourly chart */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-white/70">Events per hour (24h)</p>
          <span className="text-xs text-sky-400 font-mono">Total: {HOURLY.reduce((s, n) => s + n, 0) * 1000} events</span>
        </div>
        <div className="flex items-end gap-1 h-24">
          {HOURLY.map((v, i) => (
            <div key={i} title={`${i}:00 — ${v}k events`}
              className="flex-1 rounded-sm bg-sky-500/50 hover:bg-sky-400/70 transition-colors cursor-pointer"
              style={{ height: `${(v / maxHourly) * 100}%` }} />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-white/20 font-mono mt-1">
          <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top contracts */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
          <p className="text-sm font-medium text-white/70 mb-4">Most active contracts</p>
          <div className="space-y-3">
            {TOP_CONTRACTS.map((c, i) => (
              <div key={c.addr} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-white/20 font-mono w-4">{i + 1}</span>
                    <span className="font-mono text-sky-400/80">{c.addr}</span>
                    <span className="text-[10px] text-white/30 border border-white/10 px-1.5 py-0.5 rounded">{c.type}</span>
                  </div>
                  <span className="text-white/50 tabular-nums">{c.events.toLocaleString()}</span>
                </div>
                <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-sky-500/60 rounded-full" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Event topic distribution */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
          <p className="text-sm font-medium text-white/70 mb-4">Event topic distribution</p>
          <div className="flex h-4 rounded-full overflow-hidden mb-4 gap-px">
            {TOPIC_DIST.map(t => (
              <div key={t.topic} className={`${t.color} transition-all`}
                style={{ width: `${(t.count / totalTopics) * 100}%` }} title={t.topic} />
            ))}
          </div>
          <div className="space-y-2">
            {TOPIC_DIST.map(t => (
              <div key={t.topic} className="flex items-center gap-3 text-xs">
                <span className={`w-2 h-2 rounded-sm shrink-0 ${t.color}`} />
                <span className="text-white/60 font-mono w-20">{t.topic}</span>
                <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                  <div className={`h-full rounded-full ${t.color}`} style={{ width: `${(t.count / totalTopics) * 100}%` }} />
                </div>
                <span className="text-white/30 tabular-nums shrink-0">{((t.count / totalTopics) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
