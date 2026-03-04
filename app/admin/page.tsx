'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Submission, AdminStats } from '@/lib/types'

function statusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Pending', cls: 'badge-pending' },
    under_review: { label: 'Under review', cls: 'badge-under-review' },
    listed: { label: 'Listed', cls: 'badge-listed' },
    approved: { label: 'Approved', cls: 'badge-listed' },
    rejected: { label: 'Rejected', cls: 'badge-rejected' },
    sold: { label: 'Sold', cls: 'badge-sold' },
  }
  const b = map[status] ?? { label: status, cls: 'badge-pending' }
  return <span className={b.cls}>{b.label}</span>
}

function conditionLabel(c: string) {
  return (
    { sealed: 'Sealed', opened_unused: 'Opened, unused', lightly_used: 'Lightly used' }[c] ?? c
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs text-stone-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-semibold text-stone-900">{value}</p>
      {sub && <p className="text-xs text-stone-400 mt-0.5">{sub}</p>}
    </div>
  )
}

const filterTabs = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending review' },
  { value: 'listed', label: 'Listed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'sold', label: 'Sold' },
]

export default function AdminPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    const [subsRes, statsRes] = await Promise.all([
      fetch(`/api/admin/submissions${filter ? `?status=${filter}` : ''}`),
      fetch('/api/admin/stats'),
    ])
    if (subsRes.ok) setSubmissions(await subsRes.json())
    if (statsRes.ok) setStats(await statsRes.json())
    setLoading(false)
  }, [filter])

  useEffect(() => {
    setLoading(true)
    fetchData()
  }, [fetchData])

  // Live polling every 15s
  useEffect(() => {
    const id = setInterval(fetchData, 15000)
    return () => clearInterval(id)
  }, [fetchData])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs text-stone-400 uppercase tracking-widest mb-1">
            Unboxd
          </p>
          <h1 className="text-2xl font-semibold text-stone-900">Admin panel</h1>
          <p className="text-stone-500 text-sm mt-1">
            Review submissions, approve or reject, and manage listings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-stone-400">Live — updates every 15s</span>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <StatCard label="Total submissions" value={stats.total_submissions} />
          <StatCard
            label="Pending review"
            value={stats.pending_review}
            sub={stats.pending_review > 0 ? 'Needs attention' : 'All clear'}
          />
          <StatCard label="Currently listed" value={stats.currently_listed} />
          <StatCard label="Total sold" value={stats.total_sold} />
          <StatCard
            label="Revenue"
            value={`€${stats.total_revenue.toFixed(2)}`}
            sub="From completed sales"
          />
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 border-b border-stone-200">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              filter === tab.value
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 bg-stone-100 rounded animate-pulse" />
          ))}
        </div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-stone-500 text-sm">No submissions match this filter.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide">
                  Reference
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide">
                  Product
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide hidden sm:table-cell">
                  Condition
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide hidden sm:table-cell">
                  Original price
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide hidden sm:table-cell">
                  Submitted
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {submissions.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs text-stone-600">
                      {s.tracking_code}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-stone-900 leading-snug">
                      {s.product_name}
                    </p>
                    <p className="text-xs text-stone-400 mt-0.5">{s.brand}</p>
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell text-stone-600">
                    {conditionLabel(s.condition)}
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell font-medium text-stone-900">
                    €{s.original_price.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    {statusBadge(s.status)}
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell text-stone-500 text-xs">
                    {new Date(s.created_at).toLocaleDateString('en-IE', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/admin/review/${s.id}`}
                      className={`text-xs font-medium transition-colors ${
                        s.status === 'pending'
                          ? 'text-stone-900 hover:underline'
                          : 'text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      {s.status === 'pending' ? 'Review' : 'View'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
