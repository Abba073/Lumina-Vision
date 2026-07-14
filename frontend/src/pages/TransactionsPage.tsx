import { useState } from 'react'

interface Transaction {
  id: string
  hash: string
  timestamp: string
  type: string
  from: string
  to: string
  amount: string
  status: 'success' | 'pending' | 'failed'
  fee: string
}

export default function TransactionsPage() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const mockTransactions: Transaction[] = [
    {
      id: '1',
      hash: '0x7a8f9b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
      timestamp: '2026-06-03T10:30:00Z',
      type: 'Payment',
      from: 'GABC...XYZ',
      to: 'GDEF...ABC',
      amount: '1,250.00 XLM',
      status: 'success',
      fee: '0.00001 XLM',
    },
    {
      id: '2',
      hash: '0x1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
      timestamp: '2026-06-03T10:25:00Z',
      type: 'Create Account',
      from: 'GHIJ...DEF',
      to: 'GKLM...GHI',
      amount: '2.00 XLM',
      status: 'success',
      fee: '0.00001 XLM',
    },
    {
      id: '3',
      hash: '0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d',
      timestamp: '2026-06-03T10:20:00Z',
      type: 'Contract Invoke',
      from: 'GNOP...JKL',
      to: 'Contract: CQRS...MNO',
      amount: '-',
      status: 'pending',
      fee: '0.0001 XLM',
    },
    {
      id: '4',
      hash: '0x5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e',
      timestamp: '2026-06-03T10:15:00Z',
      type: 'Trustline',
      from: 'GTUV...PQR',
      to: 'Asset: USDC',
      amount: '-',
      status: 'success',
      fee: '0.00001 XLM',
    },
    {
      id: '5',
      hash: '0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f',
      timestamp: '2026-06-03T10:10:00Z',
      type: 'Payment',
      from: 'GWXY...STU',
      to: 'GZAB...VWX',
      amount: '5,000.00 USDC',
      status: 'failed',
      fee: '0.00001 XLM',
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-400 bg-green-500/20 border-green-500/30'
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
      case 'failed':
        return 'text-red-400 bg-red-500/20 border-red-500/30'
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Payment':
        return 'bg-blue-500/20 text-blue-400'
      case 'Contract Invoke':
        return 'bg-purple-500/20 text-purple-400'
      case 'Create Account':
        return 'bg-green-500/20 text-green-400'
      case 'Trustline':
        return 'bg-orange-500/20 text-orange-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">
            Transactions
          </h1>
          <p className="text-gray-400">Real-time Stellar network transaction monitoring</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
            <div className="text-gray-400 text-sm mb-1">Total Transactions</div>
            <div className="text-3xl font-bold text-white">1.2M</div>
            <div className="text-green-400 text-xs mt-1">↑ 12% today</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
            <div className="text-gray-400 text-sm mb-1">24h Volume</div>
            <div className="text-3xl font-bold text-emerald-400">$45.2M</div>
            <div className="text-green-400 text-xs mt-1">↑ 8.3%</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
            <div className="text-gray-400 text-sm mb-1">Success Rate</div>
            <div className="text-3xl font-bold text-green-400">99.8%</div>
            <div className="text-gray-400 text-xs mt-1">Last 1000 txs</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
            <div className="text-gray-400 text-sm mb-1">Avg Fee</div>
            <div className="text-3xl font-bold text-cyan-400">0.00001</div>
            <div className="text-gray-400 text-xs mt-1">XLM per tx</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Search Transaction</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by hash, address, or contract..."
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-300"
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Transaction Type</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-300"
              >
                <option value="all">All Types</option>
                <option value="payment">Payment</option>
                <option value="contract">Contract Invoke</option>
                <option value="account">Create Account</option>
                <option value="trustline">Trustline</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-4">
          {mockTransactions.map((tx, index) => (
            <div
              key={tx.id}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(tx.type)}`}>
                      {tx.type}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(tx.status)}`}
                    >
                      {tx.status.toUpperCase()}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {new Date(tx.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-sm">Hash:</span>
                      <code className="text-emerald-400 font-mono text-sm break-all">{tx.hash}</code>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-sm">From:</span>
                        <code className="text-cyan-400 font-mono text-sm">{tx.from}</code>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-sm">To:</span>
                        <code className="text-cyan-400 font-mono text-sm">{tx.to}</code>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">{tx.amount}</div>
                    <div className="text-gray-400 text-sm">Fee: {tx.fee}</div>
                  </div>
                  <button className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all duration-300 text-sm">
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-all duration-300">
            Load More Transactions
          </button>
        </div>

        {/* Wave Contribution */}
        <div className="mt-8 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl">🌊</div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Help Build Transaction Features</h3>
              <p className="text-gray-300 mb-4">
                We need advanced filtering, real-time updates, transaction tracing, and export functionality!
              </p>
              <button className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all duration-300">
                View Open Issues →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
