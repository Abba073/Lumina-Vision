import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    if (q.startsWith('G') && q.length === 56) {
      navigate(`/account/${q}`)
    } else if (q.startsWith('C') && q.length === 56) {
      navigate(`/contract/${q}`)
    } else {
      navigate(`/events?q=${encodeURIComponent(q)}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 flex-wrap sm:flex-nowrap">
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search by contract address, account ID, or topic…"
        className="flex-1 min-w-[200px] bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500/50 transition-shadow"
      />
      <button
        type="submit"
        className="rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-900/30 ring-1 ring-white/10 hover:from-sky-500 hover:to-blue-500 transition-all"
      >
        Search
      </button>
    </form>
  )
}
