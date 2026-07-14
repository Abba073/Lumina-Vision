import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import EventTable from '../components/EventTable'
import { api, Event } from '../lib/api'

export default function AccountPage() {
  const { id } = useParams<{ id: string }>()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    api.getAccountEvents(id).then(setEvents).finally(() => setLoading(false))
  }, [id])

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-[10px] font-bold tracking-widest text-sky-400 uppercase">Account Overview</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Active Identity</h1>
          <p className="font-mono text-sm text-slate-400 mt-1 break-all bg-slate-900/50 px-3 py-1.5 rounded-lg border border-white/5 shadow-inner">
            {id}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="bg-slate-900/40 border border-white/5 rounded-xl px-4 py-2 shadow-sm">
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">Activity</p>
            <p className="text-lg font-bold text-white leading-tight">{events.length} <span className="text-xs text-slate-400 font-normal">events</span></p>
          </div>
          <div className="bg-slate-900/40 border border-white/5 rounded-xl px-4 py-2 shadow-sm">
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">Status</p>
            <p className="text-lg font-bold text-green-400 leading-tight">Live</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">Transaction History</h2>
        <EventTable events={events} loading={loading} />
      </div>
    </div>
  )
}

