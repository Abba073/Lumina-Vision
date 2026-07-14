const BASE = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000'

export interface Event {
  id: string
  ledger: number
  contract: string
  topics: string[]
  value: string
  timestamp: string
}

export interface Stats {
  totalEvents: number
  totalContracts: number
  latestLedger: number
  eventsLast24h: number
}

const MOCK_STATS: Stats = {
  totalEvents: 1240582,
  totalContracts: 842,
  latestLedger: 52401294,
  eventsLast24h: 18402
}

const MOCK_EVENTS: Event[] = [
  {
    id: 'ev_1',
    ledger: 52401294,
    contract: 'CC5...2A4',
    topics: ['Transfer', '0x1', '0x2'],
    value: '1000.00 XLM',
    timestamp: new Date().toISOString()
  },
  {
    id: 'ev_2',
    ledger: 52401293,
    contract: 'GA3...9X1',
    topics: ['Mint', '0x99'],
    value: '500.0 USDC',
    timestamp: new Date(Date.now() - 15000).toISOString()
  },
  {
    id: 'ev_3',
    ledger: 52401292,
    contract: 'CB7...L0P',
    topics: ['Swap', 'XLM', 'USDC'],
    value: '250.0 XLM -> 31.2 USDC',
    timestamp: new Date(Date.now() - 45000).toISOString()
  },
  {
    id: 'ev_4',
    ledger: 52401291,
    contract: 'GD4...H7K',
    topics: ['Withdraw', '0x55'],
    value: '15.0000000',
    timestamp: new Date(Date.now() - 120000).toISOString()
  }
]

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`)
    if (!res.ok) throw new Error(`API error ${res.status}`)
    return await res.json()
  } catch (e) {
    console.warn(`Lumina Engine unreachable at ${path}, using mock fallback.`, e)
    return new Promise((resolve) => setTimeout(() => resolve(fallback), 800))
  }
}

export const api = {
  getStats: () => get<Stats>('/stats', MOCK_STATS),
  getEvents: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return get<Event[]>(`/events${qs}`, MOCK_EVENTS)
  },
  getContractEvents: (address: string) => get<Event[]>(`/contracts/${address}/events`, MOCK_EVENTS),
  getAccountEvents: (id: string) => get<Event[]>(`/accounts/${id}/events`, MOCK_EVENTS),
}

