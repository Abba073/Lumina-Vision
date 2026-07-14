import { Link, useLocation } from 'react-router-dom'
import { ReactNode, useState } from 'react'
import SearchBar from './SearchBar'

const NAV = [
  { to: '/', label: 'Explorer' },
  { to: '/events', label: 'Events' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/transactions', label: 'Transactions' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [mobile, setMobile] = useState(false)
  return (
    <div className="min-h-screen bg-[#040b14] text-white">
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute top-0 right-1/3 w-[500px] h-[500px] bg-sky-600/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-cyan-700/4 rounded-full blur-[80px]" />
      </div>

      <header className="sticky top-0 z-20 border-b border-white/[0.05] bg-[#040b14]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-14 flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400 to-cyan-600 flex items-center justify-center text-sm shadow-lg shadow-sky-900/40">
                💡
              </div>
              <span className="font-semibold text-sm">
                Lumina
                <span className="text-sky-400/70 font-normal ml-1 hidden sm:inline">/ vision</span>
              </span>
            </Link>

            <div className="flex-1 max-w-sm hidden sm:block">
              <SearchBar compact />
            </div>

            <nav className="hidden sm:flex items-center gap-0.5 ml-auto">
              {NAV.map(({ to, label }) => (
                <Link key={to} to={to}
                  className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                    pathname === to ? 'bg-white/10 text-white font-medium' : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                  }`}>
                  {label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto sm:ml-0 flex items-center gap-2">
              <span className="hidden sm:flex items-center gap-1.5 text-xs text-sky-400">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                Live
              </span>
              <button className="sm:hidden text-white/40 hover:text-white" onClick={() => setMobile(v => !v)}>
                {mobile ? '✕' : '☰'}
              </button>
            </div>
          </div>
        </div>
        {mobile && (
          <div className="sm:hidden border-t border-white/[0.05] bg-[#040b14]/95 px-4 py-3 space-y-1">
            {NAV.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMobile(false)}
                className={`block px-3 py-2 rounded-lg text-sm ${pathname === to ? 'bg-white/10 text-white' : 'text-white/40'}`}>
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      <footer className="relative z-10 border-t border-white/[0.04] py-4 text-center">
        <p className="text-xs text-white/20">Lumina · Real-time Stellar event indexer · Stellar Wave 5</p>
      </footer>
    </div>
  )
}
