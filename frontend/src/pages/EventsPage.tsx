import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import EventTable from '../components/EventTable'
import { useEvents } from '../hooks/useEvents'

export default function EventsPage() {
  const [searchParams] = useSearchParams()
  const [contract, setContract] = useState(searchParams.get('contract') ?? '')
  const [topic, setTopic] = useState(searchParams.get('topic') ?? '')

  const params: Record<string, string> = {}
  if (contract) params.contract = contract
  if (topic) params.topic = topic

  const { events, loading } = useEvents(params)

  return (
    <div className="space-y-6 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">Events</h1>
          <p className="text-gray-400 mt-1">Real-time blockchain event stream</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 rounded-lg text-sm font-medium transition-all">
            Export CSV
          </button>
          <button className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg text-sm font-semibold transition-all">
            Live Monitor
          </button>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input
          value={contract}
          onChange={e => setContract(e.target.value)}
          placeholder="Filter by contract address"
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-teal-500 flex-1 min-w-[300px] placeholder-gray-500 text-white"
        />
        <input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Filter by topic"
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 flex-1 min-w-[250px] placeholder-gray-500 text-white"
        />
        <button className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-all">
          Clear Filters
        </button>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-1">
        <EventTable events={events} loading={loading} />
      </div>
    </div>
  )
}
