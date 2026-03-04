'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Submission } from '@/lib/types'

const safetyChecks = [
  { key: 'seal_ok', label: 'Seal and packaging intact', desc: 'No damage, seal unbroken (if sealed)' },
  { key: 'expiry_ok', label: 'Expiry date acceptable', desc: 'At least 6 months remaining' },
  { key: 'batch_ok', label: 'Batch code present or verified', desc: 'Matches product records' },
  { key: 'condition_matches', label: 'Condition matches description', desc: 'Physical inspection matches seller claim' },
  { key: 'seller_ok', label: 'Seller information verified', desc: 'No flags on account or email' },
]

function conditionLabel(c: string) {
  return (
    { sealed: 'Sealed', opened_unused: 'Opened, unused', lightly_used: 'Lightly used' }[c] ?? c
  )
}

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

export default function AdminReviewPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Safety checks state
  const [checks, setChecks] = useState<Record<string, boolean>>({
    seal_ok: false,
    expiry_ok: false,
    batch_ok: false,
    condition_matches: false,
    seller_ok: false,
  })

  // Form fields
  const [buyPrice, setBuyPrice] = useState('')
  const [sellPrice, setSellPrice] = useState('')
  const [safetyNotes, setSafetyNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [mode, setMode] = useState<'approve' | 'reject'>('approve')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const fetchSub = async () => {
      try {
        const res = await fetch(`/api/admin/submissions/${id}`)
        if (res.status === 404) {
          setNotFound(true)
        } else if (res.ok) {
          const data = await res.json()
          setSubmission(data)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchSub()
  }, [id])

  const checkedCount = Object.values(checks).filter(Boolean).length
  const autoTrustScore = Math.round((checkedCount / safetyChecks.length) * 100)

  const buyPriceNum = parseFloat(buyPrice) || 0
  const sellPriceNum = parseFloat(sellPrice) || 0
  const margin = sellPriceNum - buyPriceNum
  const marginPct = sellPriceNum > 0 ? Math.round((margin / sellPriceNum) * 100) : 0
  const savingPct = submission
    ? Math.round(((submission.original_price - sellPriceNum) / submission.original_price) * 100)
    : 0

  const handleToggleCheck = (key: string) => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSubmit = async () => {
    if (!submission) return
    setSubmitting(true)

    const payload =
      mode === 'approve'
        ? {
            safety_approved: true,
            safety_notes: safetyNotes,
            buy_price: buyPriceNum,
            sell_price: sellPriceNum,
            trust_score: autoTrustScore,
          }
        : {
            safety_approved: false,
            safety_notes: safetyNotes,
            rejection_reason: rejectionReason,
          }

    try {
      const res = await fetch(`/api/admin/submissions/${id}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        const data = await res.json()
        setSubmission(data)
        setDone(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 animate-pulse">
        <div className="h-4 bg-stone-200 rounded w-32 mb-8" />
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="h-40 bg-stone-100 rounded" />
            <div className="h-20 bg-stone-100 rounded" />
          </div>
          <div className="h-80 bg-stone-100 rounded" />
        </div>
      </div>
    )
  }

  if (notFound || !submission) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 text-center">
        <p className="text-stone-500">Submission not found.</p>
        <Link href="/admin" className="text-sm text-stone-900 underline mt-2 inline-block">
          Back to admin
        </Link>
      </div>
    )
  }

  const alreadyReviewed = ['listed', 'rejected', 'sold'].includes(submission.status)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-stone-400 mb-6">
        <Link href="/admin" className="hover:text-stone-700 transition-colors">Admin</Link>
        <span>/</span>
        <span className="text-stone-900">Review #{id}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">
            {submission.product_name}
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">
            {submission.brand} — submitted by {submission.seller_name}
          </p>
        </div>
        {statusBadge(submission.status)}
      </div>

      {/* Done confirmation */}
      {done && (
        <div className={`mb-6 p-4 rounded-lg border ${
          submission.status === 'listed'
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <p className={`font-medium text-sm ${
            submission.status === 'listed' ? 'text-green-800' : 'text-red-800'
          }`}>
            {submission.status === 'listed'
              ? `Submission approved. Product is now listed in the shop at €${submission.sell_price?.toFixed(2)}.`
              : 'Submission rejected. The seller will be notified.'}
          </p>
          <Link
            href="/admin"
            className="text-sm underline mt-1 inline-block text-stone-600"
          >
            Back to admin panel
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Submission details */}
        <div className="space-y-5">
          <div className="card p-5">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-4">
              Seller
            </p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-500">Name</dt>
                <dd className="font-medium text-stone-900">{submission.seller_name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Email</dt>
                <dd className="font-medium text-stone-900">{submission.seller_email}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-4">
              Product
            </p>
            <dl className="space-y-2 text-sm">
              {[
                ['Brand', submission.brand],
                ['Category', submission.category],
                ['Condition', conditionLabel(submission.condition)],
                ['Original price paid', `€${submission.original_price.toFixed(2)}`],
                ['Expiry date', submission.expiry_date],
                ['Batch code', submission.batch_code || 'Not provided'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-stone-500 flex-shrink-0">{label}</dt>
                  <dd className="font-medium text-stone-900 text-right capitalize">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card p-5">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">
              Seller description
            </p>
            <p className="text-sm text-stone-700 leading-relaxed">
              {submission.description}
            </p>
          </div>

          <div className="card p-5">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-1">
              Tracking reference
            </p>
            <p className="font-mono text-stone-900">{submission.tracking_code}</p>
            <p className="text-xs text-stone-400 mt-0.5">
              Submitted {new Date(submission.created_at).toLocaleDateString('en-IE', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Right: Review form */}
        <div className="space-y-5">
          {alreadyReviewed ? (
            <div className="card p-5 space-y-4">
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">
                Review on record
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Decision</span>
                  <span>{statusBadge(submission.status)}</span>
                </div>
                {submission.trust_score !== undefined && submission.trust_score !== null && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">Trust score</span>
                    <span className="font-medium">{submission.trust_score}/100</span>
                  </div>
                )}
                {submission.buy_price && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">Paid to seller</span>
                    <span className="font-medium">€{submission.buy_price.toFixed(2)}</span>
                  </div>
                )}
                {submission.sell_price && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">Listed at</span>
                    <span className="font-medium">€{submission.sell_price.toFixed(2)}</span>
                  </div>
                )}
                {submission.safety_notes && (
                  <div>
                    <p className="text-stone-500">Notes</p>
                    <p className="text-stone-700 mt-1">{submission.safety_notes}</p>
                  </div>
                )}
                {submission.rejection_reason && (
                  <div>
                    <p className="text-stone-500">Rejection reason</p>
                    <p className="text-stone-700 mt-1">{submission.rejection_reason}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Safety checklist */}
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">
                    Safety checklist
                  </p>
                  <span className="text-sm font-semibold text-stone-900">
                    {checkedCount}/{safetyChecks.length} passed
                  </span>
                </div>

                <div className="space-y-2">
                  {safetyChecks.map((check) => (
                    <label
                      key={check.key}
                      className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${
                        checks[check.key]
                          ? 'border-green-300 bg-green-50'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checks[check.key]}
                        onChange={() => handleToggleCheck(check.key)}
                        className="mt-0.5 flex-shrink-0"
                      />
                      <div>
                        <p className="text-sm font-medium text-stone-900">{check.label}</p>
                        <p className="text-xs text-stone-500">{check.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-stone-500">Auto trust score</span>
                    <span className="text-sm font-semibold text-stone-900">
                      {autoTrustScore}/100
                    </span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        autoTrustScore >= 80 ? 'bg-green-500' :
                        autoTrustScore >= 60 ? 'bg-amber-400' : 'bg-red-400'
                      }`}
                      style={{ width: `${autoTrustScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Decision toggle */}
              <div className="card p-5">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-3">
                  Decision
                </p>
                <div className="flex gap-2 mb-5">
                  <button
                    onClick={() => setMode('approve')}
                    className={`flex-1 py-2 rounded text-sm font-medium transition-colors border ${
                      mode === 'approve'
                        ? 'bg-green-600 text-white border-green-600'
                        : 'bg-white text-stone-600 border-stone-300 hover:border-stone-400'
                    }`}
                  >
                    Approve and list
                  </button>
                  <button
                    onClick={() => setMode('reject')}
                    className={`flex-1 py-2 rounded text-sm font-medium transition-colors border ${
                      mode === 'reject'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-stone-600 border-stone-300 hover:border-stone-400'
                    }`}
                  >
                    Reject
                  </button>
                </div>

                {mode === 'approve' && (
                  <div className="space-y-4">
                    {/* Pricing calculator */}
                    <div className="bg-stone-50 rounded-lg p-4 space-y-3">
                      <p className="text-xs font-medium text-stone-700 uppercase tracking-wide">
                        Pricing
                      </p>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-stone-500">Original RRP</span>
                        <span className="font-semibold text-stone-900">
                          €{submission.original_price.toFixed(2)}
                        </span>
                      </div>

                      <div>
                        <label className="text-xs text-stone-500 mb-1 block">
                          Pay seller (buy price, €)
                        </label>
                        <input
                          type="number"
                          step="0.50"
                          min="0"
                          className="input text-sm"
                          value={buyPrice}
                          onChange={(e) => setBuyPrice(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-stone-500 mb-1 block">
                          Sell to customer (sell price, €)
                        </label>
                        <input
                          type="number"
                          step="0.50"
                          min="0"
                          className="input text-sm"
                          value={sellPrice}
                          onChange={(e) => setSellPrice(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>

                      {buyPriceNum > 0 && sellPriceNum > 0 && (
                        <div className="border-t border-stone-200 pt-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500">Our margin</span>
                            <span className={`font-semibold ${margin >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                              €{margin.toFixed(2)} ({marginPct}%)
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500">Buyer saving</span>
                            <span className="font-semibold text-stone-700">
                              {savingPct}% off original
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500">Seller payout</span>
                            <span className="font-semibold text-stone-700">
                              €{buyPriceNum.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {mode === 'reject' && (
                  <div className="space-y-3">
                    <div>
                      <label className="label">Rejection reason (shown to seller)</label>
                      <textarea
                        rows={3}
                        className="input resize-none"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g. Product expiry is within 6 months. We cannot accept items with less than 6 months remaining shelf life."
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label className="label">Internal safety notes</label>
                  <textarea
                    rows={2}
                    className="input resize-none"
                    value={safetyNotes}
                    onChange={(e) => setSafetyNotes(e.target.value)}
                    placeholder="Notes for internal records. Also shown to the seller on the track page."
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={
                    submitting ||
                    (mode === 'approve' && (!buyPriceNum || !sellPriceNum))
                  }
                  className={`mt-4 w-full py-3 rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    mode === 'approve'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {submitting
                    ? 'Processing...'
                    : mode === 'approve'
                    ? 'Approve and publish listing'
                    : 'Reject submission'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
