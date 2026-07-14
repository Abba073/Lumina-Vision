import { useState } from 'react'

export interface LuminaEvent {
  id: string
  ledger: number
  contract: string
  topics: string[]
  value: string
  timestamp: string
}

interface Props {
  events: LuminaEvent[]
  loading?: boolean
}

export default function EventTable({ events, loading }: Props) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  if (loading) return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-14 bg-slate-900/60 rounded-xl border border-white/5 animate-pulse" />
      ))}
    </div>
  )
  if (!events.length) return <p className="text-slate-500 text-sm text-center py-8">No events indexed for this query.</p>

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/30 backdrop-blur-md shadow-xl ring-1 ring-white/5">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="text-slate-400 border-b border-white/10 bg-slate-900/50">
            <th className="py-3 px-4 font-semibold">Ledger</th>
            <th className="py-3 px-4 font-semibold">Contract Address</th>
            <th className="py-3 px-4 font-semibold">Topics</th>
            <th className="py-3 px-4 font-semibold">Decoded Value</th>
            <th className="py-3 px-4 font-semibold">Time</th>
            <th className="py-3 px-4 font-semibold"><span className="sr-only">Expand</span></th>
          </tr>
        </thead>
        <tbody>
          {events.map(ev => {
            const isExpanded = expandedRow === ev.id
            return (
              <>
                <tr 
                  key={ev.id} 
                  onClick={() => setExpandedRow(isExpanded ? null : ev.id)}
                  className="border-b border-white/5 hover:bg-sky-500/5 transition-colors cursor-pointer"
                >
                  <td className="py-4.5 px-4 font-mono text-sky-400 text-xs font-semibold">{ev.ledger}</td>
                  <td className="py-4.5 px-4 font-mono text-xs text-slate-300 select-all" title={ev.contract}>
                    {ev.contract.slice(0, 8)}...{ev.contract.slice(-6)}
                  </td>
                  <td className="py-4.5 px-4 flex flex-wrap gap-1.5">
                    {ev.topics.map((t, idx) => (
                      <span 
                        key={idx} 
                        className={`text-[9px] font-mono px-2 py-0.5 rounded-full border font-bold uppercase ${
                          t === 'transfer' ? 'bg-sky-950/40 text-sky-400 border-sky-900/40' :
                          t === 'mint' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/40' :
                          t === 'burn' ? 'bg-rose-950/40 text-rose-400 border-rose-900/40' :
                          'bg-slate-900 text-slate-400 border-white/5'
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </td>
                  <td className="py-4.5 px-4 font-mono text-xs text-emerald-400 font-medium">{ev.value}</td>
                  <td className="py-4.5 px-4 text-xs text-slate-500">{ev.timestamp}</td>
                  <td className="py-4.5 px-4 text-slate-500 text-xs">{isExpanded ? '▲' : '▼'}</td>
                </tr>
                
                {isExpanded && (
                  <tr key={`${ev.id}-details`} className="bg-slate-900/40 border-b border-white/5">
                    <td colSpan={6} className="p-5 font-mono text-[10px] text-slate-400 space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">RAW XDR Topics (ScVal Array)</p>
                          <div className="space-y-1">
                            {ev.topics.map((t, idx) => (
                              <div key={idx} className="bg-slate-950/70 p-2 rounded border border-white/5">
                                <span className="text-sky-400">topic[{idx}]:</span>
                                <span className="text-slate-300 ml-1.5">{t} (Symbol)</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Decoded JSON Representation</p>
                          <pre className="bg-slate-950/70 p-3 rounded border border-white/5 text-slate-300 overflow-x-auto">
{JSON.stringify({
  eventId: ev.id,
  contractId: ev.contract,
  ledgerSeq: ev.ledger,
  eventTopicList: ev.topics,
  eventValueDecoded: ev.value,
  timestampString: ev.timestamp
}, null, 2)}
                          </pre>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
