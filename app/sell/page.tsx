'use client'

import { useState } from 'react'
import Link from 'next/link'

const categories = [
  { value: 'skincare', label: 'Skincare' },
  { value: 'makeup', label: 'Makeup' },
  { value: 'haircare', label: 'Haircare' },
  { value: 'fragrance', label: 'Fragrance' },
  { value: 'bodycare', label: 'Bodycare' },
]

const conditions = [
  {
    value: 'sealed',
    label: 'Sealed',
    desc: 'Original seal fully intact, never opened.',
  },
  {
    value: 'opened_unused',
    label: 'Opened, unused',
    desc: 'Packaging opened to inspect, but product never applied.',
  },
  {
    value: 'lightly_used',
    label: 'Lightly used',
    desc: 'Used no more than 2–3 times. Less than 20% of product used.',
  },
]

interface FormData {
  seller_name: string
  seller_email: string
  product_name: string
  brand: string
  category: string
  condition: string
  description: string
  original_price: string
  expiry_date: string
  batch_code: string
}

const defaultForm: FormData = {
  seller_name: '',
  seller_email: '',
  product_name: '',
  brand: '',
  category: '',
  condition: '',
  description: '',
  original_price: '',
  expiry_date: '',
  batch_code: '',
}

export default function SellPage() {
  const [form, setForm] = useState<FormData>(defaultForm)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState<{
    tracking_code: string
    id: number
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const set = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          original_price: parseFloat(form.original_price),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Something went wrong. Please try again.')
        return
      }

      const data = await res.json()
      setSubmitted({ tracking_code: data.tracking_code, id: data.id })
    } catch {
      setError('Unable to submit. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="card p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-stone-900 mb-2">
            Submission received
          </h1>
          <p className="text-stone-500 text-sm mb-6">
            Your product has been submitted for review. Our team will assess it
            within 24–48 hours and update your status.
          </p>

          <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 mb-6">
            <p className="text-xs text-stone-500 mb-1">Your tracking reference</p>
            <p className="text-xl font-mono font-semibold text-stone-900 tracking-wider">
              {submitted.tracking_code}
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Save this code — you will need it to check your submission status.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/sell/track?code=${submitted.tracking_code}`}
              className="btn-primary text-sm px-5 py-2.5"
            >
              Track my submission
            </Link>
            <button
              onClick={() => {
                setForm(defaultForm)
                setSubmitted(null)
              }}
              className="btn-secondary text-sm px-5 py-2.5"
            >
              Submit another item
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Submit a product</h1>
        <p className="text-stone-500 text-sm mt-2">
          Tell us about your unused cosmetic. Once submitted, our team will
          review it within 24–48 hours. If accepted, we set a fair sell price
          and list it in our marketplace — then pay you when it sells.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Seller details */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wide">
            Your details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="seller_name">
                Full name
              </label>
              <input
                id="seller_name"
                type="text"
                className="input"
                value={form.seller_name}
                onChange={(e) => set('seller_name', e.target.value)}
                required
                placeholder="Jane Smith"
              />
            </div>
            <div>
              <label className="label" htmlFor="seller_email">
                Email address
              </label>
              <input
                id="seller_email"
                type="email"
                className="input"
                value={form.seller_email}
                onChange={(e) => set('seller_email', e.target.value)}
                required
                placeholder="jane@example.com"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Product details */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wide">
            Product details
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="product_name">
                Product name
              </label>
              <input
                id="product_name"
                type="text"
                className="input"
                value={form.product_name}
                onChange={(e) => set('product_name', e.target.value)}
                required
                placeholder="e.g. Double Serum Eye"
              />
            </div>
            <div>
              <label className="label" htmlFor="brand">
                Brand
              </label>
              <input
                id="brand"
                type="text"
                className="input"
                value={form.brand}
                onChange={(e) => set('brand', e.target.value)}
                required
                placeholder="e.g. Clarins"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="category">
                Category
              </label>
              <select
                id="category"
                className="input"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                required
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="original_price">
                Original price paid (€)
              </label>
              <input
                id="original_price"
                type="number"
                step="0.01"
                min="1"
                className="input"
                value={form.original_price}
                onChange={(e) => set('original_price', e.target.value)}
                required
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="label">Condition</label>
            <div className="space-y-2">
              {conditions.map((c) => (
                <label
                  key={c.value}
                  className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${
                    form.condition === c.value
                      ? 'border-stone-900 bg-stone-50'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="condition"
                    value={c.value}
                    checked={form.condition === c.value}
                    onChange={(e) => set('condition', e.target.value)}
                    required
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-stone-900">{c.label}</p>
                    <p className="text-xs text-stone-500">{c.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              className="input resize-none"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              required
              placeholder="Why are you selling? What is the reason you no longer need this? Be honest — it helps your submission pass review."
            />
          </div>
        </div>

        {/* Section 3: Verification info */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wide">
            Verification information
          </h2>
          <p className="text-xs text-stone-500">
            This information is used by our assessment team to verify safety and authenticity.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="expiry_date">
                Expiry date (month/year)
              </label>
              <input
                id="expiry_date"
                type="text"
                className="input"
                value={form.expiry_date}
                onChange={(e) => set('expiry_date', e.target.value)}
                required
                placeholder="e.g. 2026-08 or N/A"
              />
            </div>
            <div>
              <label className="label" htmlFor="batch_code">
                Batch code
                <span className="text-stone-400 font-normal ml-1">(optional)</span>
              </label>
              <input
                id="batch_code"
                type="text"
                className="input"
                value={form.batch_code}
                onChange={(e) => set('batch_code', e.target.value)}
                placeholder="Usually on base of packaging"
              />
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded p-3">
            <p className="text-xs text-amber-800 leading-relaxed">
              We require a minimum of 6 months remaining shelf life on all
              accepted products. Items outside this range will be declined.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-7 py-3"
          >
            {loading ? 'Submitting...' : 'Submit for review'}
          </button>
          <p className="text-xs text-stone-400">
            By submitting, you confirm the product is yours to sell and the
            information provided is accurate.
          </p>
        </div>
      </form>
    </div>
  )
}
