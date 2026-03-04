'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Submission } from '@/lib/types'

const statusSteps = [
  { key: 'pending', label: 'Submitted', desc: 'Your submission has been received.' },
  { key: 'under_review', label: 'Under review', desc: 'Our team is assessing your item.' },
  { key: 'listed', label: 'Listed for sale', desc: 'Your item passed review and is now live.' },
  { key: 'sold', label: 'Sold', desc: 'Your item has been purchased. Payment in progress.' },
]

const rejectedStep = { key: 'rejected', label: 'Declined', desc: '' }

function getStepIndex(status: string): number {
  const map: Record<string, number> = {
    pending: 0,
    under_review: 1,
    approved: 2,
    listed: 2,
    sold: 3,
  }
  return map[status] ?? 0
}

function statusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Pending review', cls: 'badge-pending' },
    under_review: { label: 'Under review', cls: 'badge-under-review' },
    approved: { label: 'Approved', cls: 'badge-listed' },
    listed: { label: 'Listed for sale', cls: 'badge-listed' },
    rejected: { label: 'Declined', cls: 'badge-rejected' },
    sold: { label: 'Sold', cls: 'badge-sold' },
  }
  const b = map[status] ?? { label: status, cls: 'badge-pending' }
  return <span className={b.cls}>{b.label}</span>
}

function conditionLabel(c: string) {
  return { sealed: 'Sealed', opened_unused: 'Opened, unused', lightly_used: 'Lightly used' }[c] ?? c
}

function TrackContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [code, setCode] = useState(searchParams.get('code') || '')
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const fetchSubmission = async (trackCode: string) => {
    if (!trackCode.trim()) return
    setLoading(true)
    setNotFound(false)
    setSubmission(null)

    try {
      const res = await fetch(
        `/api/submissions/track/${trackCode.toUpperCase().trim()}`
      )
      if (res.status === 404) {
        setNotFound(true)
      } else if (res.ok) {
        setSubmission(await res.json())
      }
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  // Auto-load if code in URL
  useEffect(() => {
    const urlCode = searchParams.get('code')
    if (urlCode) {
      setCode(urlCode)
      fetchSubmission(urlCode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    router.replace(`/sell/track?code=${code.trim()}`)
    fetchSubmission(code)
  }

  const isRejected = submission?.status === 'rejected'
  const currentStep = submission ? getStepIndex(submission.status) : -1

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Track your submission</h1>
        <p className="text-stone-500 text-sm mt-2">
          Enter the tracking reference you received when you submitted your item.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-10">
        <input
          type="text"
          className="input flex-1 uppercase"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="UNB-XXXXXXXX"
        />
        <button type="submit" disabled={loading} className="btn-primary px-5">
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {notFound && (
        <div className="card p-6 text-center">
          <p className="text-stone-900 font-medium mb-1">Tracking reference not found</p>
          <p className="text-stone-500 text-sm">
            Check that you have entered the code exactly as it appeared in your
            confirmation. Codes are in the format UNB-XXXXXXXX.
          </p>
        </div>
      )}

      {submission && (
        <div className="space-y-5">
          {/* Header */}
          <div className="card p-5 flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-stone-900">{submission.product_name}</p>
              <p className="text-sm text-stone-500 mt-0.5">{submission.brand}</p>
            </div>
            <div className="flex-shrink-0">
              {statusBadge(submission.status)}
            </div>
          </div>

          {/* Timeline */}
          {!isRejected && (
            <div className="card p-6">
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-5">
                Submission progress
              </p>
              <div className="space-y-0">
                {statusSteps.map((step, i) => {
                  const done = i < currentStep
                  const active = i === currentStep
                  const future = i > currentStep
                  return (
                    <div key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            done
                              ? 'border-green-600 bg-green-600'
                              : active
                              ? 'border-stone-900 bg-stone-900'
                              : 'border-stone-300 bg-white'
                          }`}
                        >
                          {done ? (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span className={`text-xs font-medium ${active ? 'text-white' : 'text-stone-400'}`}>
                              {i + 1}
                            </span>
                          )}
                        </div>
                        {i < statusSteps.length - 1 && (
                          <div className={`w-px flex-1 my-1 ${done ? 'bg-green-300' : 'bg-stone-200'}`} style={{ minHeight: 24 }} />
                        )}
                      </div>
                      <div className="pb-6">
                        <p className={`text-sm font-medium ${future ? 'text-stone-400' : 'text-stone-900'}`}>
                          {step.label}
                        </p>
                        <p className={`text-xs mt-0.5 ${active ? 'text-stone-600' : 'text-stone-400'}`}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Rejection notice */}
          {isRejected && (
            <div className="card p-5 border-red-200 bg-red-50">
              <p className="text-sm font-semibold text-red-800 mb-1">
                Submission declined
              </p>
              <p className="text-sm text-red-700">
                {submission.rejection_reason ||
                  'This item did not meet our acceptance criteria.'}
              </p>
            </div>
          )}

          {/* Admin pricing — shown once listed */}
          {(submission.status === 'listed' || submission.status === 'sold') &&
            submission.sell_price &&
            submission.buy_price && (
              <div className="card p-5">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-4">
                  Pricing breakdown
                </p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-stone-50 rounded p-3">
                    <p className="text-xs text-stone-500 mb-0.5">Original RRP</p>
                    <p className="text-base font-semibold text-stone-900">
                      €{submission.original_price.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded p-3 border border-green-200">
                    <p className="text-xs text-stone-500 mb-0.5">Your payout</p>
                    <p className="text-base font-semibold text-green-700">
                      €{submission.buy_price.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-stone-50 rounded p-3">
                    <p className="text-xs text-stone-500 mb-0.5">Listed at</p>
                    <p className="text-base font-semibold text-stone-900">
                      €{submission.sell_price.toFixed(2)}
                    </p>
                  </div>
                </div>
                {submission.status === 'sold' && (
                  <div className="mt-3 bg-green-50 border border-green-200 rounded p-3 text-center">
                    <p className="text-sm font-medium text-green-800">
                      Your item has been sold. Payment of €{submission.buy_price.toFixed(2)} is being processed.
                    </p>
                  </div>
                )}
              </div>
            )}

          {/* Trust score */}
          {submission.trust_score !== null && submission.trust_score !== undefined && (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">
                  Trust score
                </p>
                <span className="text-lg font-semibold text-stone-900">
                  {submission.trust_score}/100
                </span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all"
                  style={{ width: `${submission.trust_score}%` }}
                />
              </div>
              {submission.safety_notes && (
                <p className="text-xs text-stone-500 mt-2">{submission.safety_notes}</p>
              )}
            </div>
          )}

          {/* Submission details */}
          <div className="card p-5">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-3">
              Submission details
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="text-stone-500">Category</dt>
                <dd className="text-stone-900 font-medium capitalize">{submission.category}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Condition</dt>
                <dd className="text-stone-900 font-medium">{conditionLabel(submission.condition)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Original price</dt>
                <dd className="text-stone-900 font-medium">€{submission.original_price.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Expiry</dt>
                <dd className="text-stone-900 font-medium">{submission.expiry_date}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-stone-500">Submitted</dt>
                <dd className="text-stone-900 font-medium">
                  {new Date(submission.created_at).toLocaleDateString('en-IE', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TrackPage() {
  return (
    <Suspense>
      <TrackContent />
    </Suspense>
  )
}
