'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Product } from '@/lib/types'

const categoryGradients: Record<string, string> = {
  skincare: 'from-rose-50 to-pink-100',
  makeup: 'from-fuchsia-50 to-purple-100',
  haircare: 'from-teal-50 to-cyan-100',
  fragrance: 'from-violet-50 to-indigo-100',
  bodycare: 'from-amber-50 to-orange-100',
}

function conditionLabel(c: string) {
  return (
    { sealed: 'Sealed', opened_unused: 'Opened, unused', lightly_used: 'Lightly used' }[c] ?? c
  )
}

function conditionDesc(c: string) {
  return {
    sealed: 'Original seal fully intact. Never opened.',
    opened_unused: 'Packaging opened to inspect shade/scent, but product was never applied.',
    lightly_used: 'Used no more than 2–3 times. Less than 20% of product used.',
  }[c] ?? ''
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Buy modal
  const [showBuyModal, setShowBuyModal] = useState(false)
  const [buyerName, setBuyerName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [buying, setBuying] = useState(false)
  const [orderConfirmed, setOrderConfirmed] = useState<number | null>(null)
  const [buyError, setBuyError] = useState<string | null>(null)

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch(`/api/products/${id}`)
        if (res.status === 404) {
          setNotFound(true)
        } else if (res.ok) {
          setProduct(await res.json())
        }
      } finally {
        setLoading(false)
      }
    }
    fetch_()
  }, [id])

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault()
    setBuying(true)
    setBuyError(null)

    try {
      const res = await fetch(`/api/products/${id}/buy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyer_name: buyerName, buyer_email: buyerEmail }),
      })

      if (res.status === 409) {
        setBuyError('This product was just purchased by someone else.')
        return
      }

      if (!res.ok) {
        setBuyError('Something went wrong. Please try again.')
        return
      }

      const order = await res.json()
      setOrderConfirmed(order.id)
      setProduct((p) => p ? { ...p, is_available: false } : p)
    } catch {
      setBuyError('Unable to complete purchase. Please try again.')
    } finally {
      setBuying(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 animate-pulse">
        <div className="h-4 bg-stone-200 rounded w-32 mb-8" />
        <div className="grid sm:grid-cols-2 gap-8">
          <div className="h-72 bg-stone-100 rounded-lg" />
          <div className="space-y-4">
            <div className="h-3 bg-stone-100 rounded w-20" />
            <div className="h-6 bg-stone-100 rounded w-3/4" />
            <div className="h-4 bg-stone-100 rounded w-1/2" />
          </div>
        </div>
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center">
        <p className="text-stone-500">Product not found.</p>
        <Link href="/shop" className="text-sm text-stone-900 underline mt-2 inline-block">
          Back to shop
        </Link>
      </div>
    )
  }

  const saving = product.original_price - product.sell_price
  const savingPct = Math.round((saving / product.original_price) * 100)
  const gradient = categoryGradients[product.category] ?? 'from-stone-50 to-stone-100'
  const trustColor =
    product.trust_score >= 90 ? 'text-green-700' :
    product.trust_score >= 75 ? 'text-amber-700' :
    'text-stone-600'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-stone-400 mb-8">
        <Link href="/shop" className="hover:text-stone-700 transition-colors">Shop</Link>
        <span>/</span>
        <span className="capitalize text-stone-600">{product.category}</span>
        <span>/</span>
        <span className="text-stone-900 truncate">{product.name}</span>
      </nav>

      <div className="grid sm:grid-cols-2 gap-8 lg:gap-12">
        {/* Left: Image */}
        <div>
          <div className={`bg-gradient-to-br ${gradient} rounded-lg h-72 sm:h-80 flex items-center justify-center relative`}>
            <div className="text-center px-6">
              <p className="text-sm font-medium text-stone-600 uppercase tracking-widest mb-1">
                {product.brand}
              </p>
              <p className="text-lg font-medium text-stone-800 leading-snug">
                {product.name}
              </p>
            </div>
            {product.is_auction && product.auction_end_time && new Date(product.auction_end_time) > new Date() && (
              <div className="absolute top-3 left-3 bg-stone-900 text-white text-xs font-medium px-2.5 py-1 rounded">
                Live auction
              </div>
            )}
          </div>

          {/* Safety summary */}
          <div className="mt-4 card p-4">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-3">
              Safety assessment
            </p>
            <div className="space-y-2">
              {[
                ['Seal & packaging', 'Verified'],
                ['Shelf life', `Expires ${product.expiry_date}`],
                ['Condition', conditionLabel(product.condition)],
                ['Assessment', 'Passed'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between text-sm">
                  <span className="text-stone-500">{label}</span>
                  <span className="font-medium text-stone-900 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Details */}
        <div>
          <p className="text-xs text-stone-400 uppercase tracking-widest mb-1">
            {product.brand}
          </p>
          <h1 className="text-2xl font-semibold text-stone-900 leading-tight mb-1">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mb-5">
            <span className={`text-sm font-semibold ${trustColor}`}>
              Trust score: {product.trust_score}/100
            </span>
            <span className="text-stone-200">|</span>
            <span className="text-sm text-stone-500 capitalize">{product.category}</span>
          </div>

          {/* Trust score bar */}
          <div className="mb-5">
            <div className="w-full bg-stone-100 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full bg-green-500"
                style={{ width: `${product.trust_score}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed mb-6">
            {product.description}
          </p>

          {/* Condition */}
          <div className="bg-stone-50 border border-stone-200 rounded p-3 mb-6">
            <p className="text-xs font-medium text-stone-700 mb-0.5">
              Condition: {conditionLabel(product.condition)}
            </p>
            <p className="text-xs text-stone-500">{conditionDesc(product.condition)}</p>
          </div>

          {/* Pricing */}
          <div className="mb-6">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-stone-900">
                €{product.sell_price.toFixed(2)}
              </span>
              <span className="text-base text-stone-400 line-through">
                €{product.original_price.toFixed(2)} RRP
              </span>
            </div>
            <p className="text-sm text-green-700 font-medium mt-1">
              You save €{saving.toFixed(2)} ({savingPct}% off original price)
            </p>
          </div>

          {/* Auction */}
          {product.is_auction && product.current_bid && product.auction_end_time && (
            <div className="bg-stone-900 text-white rounded-lg p-4 mb-6">
              <p className="text-xs text-stone-400 mb-1">Live auction</p>
              <p className="text-xl font-semibold mb-1">
                Current bid: €{product.current_bid.toFixed(2)}
              </p>
              <p className="text-xs text-stone-400">
                Ends {new Date(product.auction_end_time).toLocaleDateString('en-IE', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })} at {new Date(product.auction_end_time).toLocaleTimeString('en-IE', {
                  hour: '2-digit', minute: '2-digit',
                })}
              </p>
            </div>
          )}

          {/* Buy */}
          {orderConfirmed ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-5 text-center">
              <p className="font-semibold text-green-800 mb-1">Order confirmed</p>
              <p className="text-sm text-green-700">
                Order #{orderConfirmed} — a confirmation has been sent to {buyerEmail}.
              </p>
              <Link href="/shop" className="text-sm text-green-800 underline mt-3 inline-block">
                Continue browsing
              </Link>
            </div>
          ) : product.is_available ? (
            <button
              onClick={() => setShowBuyModal(true)}
              className="btn-primary w-full py-3 text-sm"
            >
              Buy now — €{product.sell_price.toFixed(2)}
            </button>
          ) : (
            <div className="bg-stone-100 rounded-lg p-4 text-center">
              <p className="text-sm font-medium text-stone-600">
                This item has been sold.
              </p>
              <Link href="/shop" className="text-sm text-stone-900 underline mt-1 inline-block">
                Browse other products
              </Link>
            </div>
          )}

          <p className="text-xs text-stone-400 mt-3 text-center">
            Full refund if product is not as described. All sales are final otherwise.
          </p>
        </div>
      </div>

      {/* Buy modal */}
      {showBuyModal && !orderConfirmed && (
        <div className="fixed inset-0 bg-stone-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-stone-900 mb-1">
              Complete purchase
            </h2>
            <p className="text-sm text-stone-500 mb-5">
              {product.name} — €{product.sell_price.toFixed(2)}
            </p>

            <form onSubmit={handleBuy} className="space-y-4">
              <div>
                <label className="label">Your name</label>
                <input
                  type="text"
                  className="input"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  required
                  placeholder="Jane Smith"
                />
              </div>
              <div>
                <label className="label">Email address</label>
                <input
                  type="email"
                  className="input"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  required
                  placeholder="jane@example.com"
                />
              </div>

              {buyError && (
                <p className="text-sm text-red-600">{buyError}</p>
              )}

              <p className="text-xs text-stone-400 bg-stone-50 rounded p-2 leading-relaxed">
                This is a prototype — no real payment is processed. In production, this would connect to Stripe.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBuyModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={buying}
                  className="btn-primary flex-1"
                >
                  {buying ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
