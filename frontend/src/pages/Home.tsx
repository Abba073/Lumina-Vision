import { useEffect, useState } from 'react'
import EventTable, { LuminaEvent } from '../components/EventTable'
import SearchBar from '../components/SearchBar'
import { api } from '../lib/api'

interface Stats { totalEvents: number; totalContracts: number; latestLedger: number; eventsLast24h: number }

const MOCK_STATS: Stats = { totalEvents: 4_821_394, totalContracts: 1_247, latestLedger: 51_982_441, eventsLast24h: 18_203 }
const MOCK_EVENTS: LuminaEvent[] = [
  { id: '1', ledger: 51982441, contract: 'CAQKFQXW...MNOPRS', topics: ['transfer'], value: '1,000.00 USDC', timestamp: '2s ago' },
  { id: '2', ledger: 51982438, contract: 'CBDLQXW2...ABCDEF', topics: ['mint'], value: '50,000 EURC', timestamp: '8s ago' },
  { id: '3', ledger: 51982435, contract: 'CCYLQXW3...GHIJKL', topics: ['swap', 'transfer'], value: '125.43 XLM', timestamp: '14s ago' },
  { id: '4', ledger: 51982430, contract: 'CDNLQXW4...MNOPQR', topics: ['burn'], value: '250.00 USDC', timestamp: '22s ago' },
  { id: '5', ledger: 51982425, contract: 'CAQKFQXW...STUVWX', topics: ['deposit'], value: '5,000.00 USDC', timestamp: '31s ago' },
]

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4">
      <p className="text-xs text-white/40 mb-1">{label}</p>
      <p className="text-xl font-bold text-white tabular-nums">{value}</p>
      {sub && <p className="text-xs text-white/30 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function Home() {
  const [stats, setStats] = useState<Stats>(MOCK_STATS)
  const [events, setEvents] = useState<LuminaEvent[]>(MOCK_EVENTS)
  const [loading, setLoading] = useState(false)
  const [ledger, setLedger] = useState(51_982_441)

  // Simulate live ledger ticker
  useEffect(() => {
    const t = setInterval(() => {
      setLedger(l => l + 1)
      setStats(s => ({ ...s, latestLedger: s.latestLedger + 1, totalEvents: s.totalEvents + Math.floor(Math.random() * 5 + 1) }))
    }, 5000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-sky-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            Ledger #{ledger.toLocaleString()}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
          Real-time on-chain explorer
          <br />
          <span className="text-white/30 font-normal text-2xl">for the Stellar network</span>
        </h1>
        <div className="max-w-2xl">
          <SearchBar />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total events indexed" value={stats.totalEvents.toLocaleString()} />
        <StatCard label="Contracts tracked" value={stats.totalContracts.toLocaleString()} />
        <StatCard label="Latest ledger" value={stats.latestLedger.toLocaleString()} sub="~5s per ledger" />
        <StatCard label="Events (24h)" value={stats.eventsLast24h.toLocaleString()} sub="last 24 hours" />
      </div>

      {/* Recent events */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-white/70">Recent events</h2>
          <a href="/events" className="text-xs text-sky-400 hover:text-sky-300 transition-colors">View all →</a>
        </div>
        <EventTable events={events} loading={loading} />
      </div>
    </div>
  )
}
