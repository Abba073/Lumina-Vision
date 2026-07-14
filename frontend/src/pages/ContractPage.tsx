import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import EventTable from '../components/EventTable'
import { api, Event } from '../lib/api'

export default function ContractPage() {
  const { address } = useParams<{ address: string }>()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!address) return
    api.getContractEvents(address).then(setEvents).finally(() => setLoading(false))
  }, [address])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold mb-1">Contract</h1>
        <p className="font-mono text-sm text-blue-400 break-all">{address}</p>
      </div>
      <EventTable events={events} loading={loading} />
    </div>
  )
}
