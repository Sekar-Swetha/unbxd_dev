'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Product } from '@/lib/types'

const categories = [
  { value: '', label: 'All categories' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'makeup', label: 'Makeup' },
  { value: 'haircare', label: 'Haircare' },
  { value: 'fragrance', label: 'Fragrance' },
  { value: 'bodycare', label: 'Bodycare' },
]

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

function TrustBadge({ score }: { score: number }) {
  const color =
    score >= 90 ? 'text-green-700 bg-green-50 border-green-200' :
    score >= 75 ? 'text-amber-700 bg-amber-50 border-amber-200' :
    'text-stone-600 bg-stone-50 border-stone-200'

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${color}`}>
      <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
      Trust {score}
    </span>
  )
}

function ProductCard({ product }: { product: Product }) {
  const saving = product.original_price - product.sell_price
  const savingPct = Math.round((saving / product.original_price) * 100)
  const gradient = categoryGradients[product.category] ?? 'from-stone-50 to-stone-100'
  const auctionEnded = product.is_auction && product.auction_end_time
    ? new Date(product.auction_end_time) < new Date()
    : false

  return (
    <Link href={`/shop/${product.id}`} className="card hover:shadow-md transition-shadow flex flex-col overflow-hidden group">
      {/* Image placeholder */}
      <div className={`bg-gradient-to-br ${gradient} h-44 flex items-center justify-center relative`}>
        <div className="text-center px-4">
          <p className="text-xs font-medium text-stone-600 uppercase tracking-widest">
            {product.brand}
          </p>
          <p className="text-sm text-stone-700 mt-1 leading-tight">{product.name}</p>
        </div>

        {product.is_auction && !auctionEnded && (
          <div className="absolute top-2 left-2 bg-stone-900 text-white text-xs font-medium px-2 py-0.5 rounded">
            Auction
          </div>
        )}

        {savingPct >= 20 && (
          <div className="absolute top-2 right-2 bg-green-600 text-white text-xs font-medium px-2 py-0.5 rounded">
            -{savingPct}%
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <p className="text-xs text-stone-500 truncate">{product.brand}</p>
            <p className="text-sm font-medium text-stone-900 leading-snug mt-0.5 line-clamp-2">
              {product.name}
            </p>
          </div>
          <TrustBadge score={product.trust_score} />
        </div>

        <p className="text-xs text-stone-500 mb-3">
          {conditionLabel(product.condition)}
        </p>

        <div className="mt-auto flex items-baseline justify-between">
          <div>
            <span className="text-base font-semibold text-stone-900">
              €{product.sell_price.toFixed(2)}
            </span>
            <span className="text-xs text-stone-400 line-through ml-2">
              €{product.original_price.toFixed(2)}
            </span>
          </div>
          <span className="text-xs text-green-700 font-medium">
            Save €{saving.toFixed(2)}
          </span>
        </div>

        {product.is_auction && product.current_bid && !auctionEnded && (
          <div className="mt-2 pt-2 border-t border-stone-100 text-xs text-stone-500">
            Current bid: <span className="font-semibold text-stone-900">€{product.current_bid.toFixed(2)}</span>
          </div>
        )}
      </div>
    </Link>
  )
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (category) params.set('category', category)
      if (maxPrice) params.set('max_price', maxPrice)

      const res = await fetch(`/api/products?${params.toString()}`)
      if (res.ok) {
        setProducts(await res.json())
      }
    } finally {
      setLoading(false)
    }
  }, [category, maxPrice])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Live polling — refresh every 30s
  useEffect(() => {
    const id = setInterval(fetchProducts, 30000)
    return () => clearInterval(id)
  }, [fetchProducts])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Verified products</h1>
          <p className="text-stone-500 text-sm mt-1">
            Every item below has passed our safety and authenticity assessment.
          </p>
        </div>
        <p className="text-xs text-stone-400">
          {products.length} item{products.length !== 1 ? 's' : ''} available
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8 p-4 bg-white rounded-lg border border-stone-200">
        <div className="flex items-center gap-2 flex-1">
          <label className="text-sm text-stone-600 whitespace-nowrap">Category:</label>
          <select
            className="input py-1.5"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-stone-600 whitespace-nowrap">Max price:</label>
          <select
            className="input py-1.5 w-32"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          >
            <option value="">Any</option>
            <option value="25">Under €25</option>
            <option value="50">Under €50</option>
            <option value="100">Under €100</option>
            <option value="200">Under €200</option>
          </select>
        </div>

        {(category || maxPrice) && (
          <button
            onClick={() => { setCategory(''); setMaxPrice('') }}
            className="text-sm text-stone-500 hover:text-stone-900 transition-colors whitespace-nowrap"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="h-44 bg-stone-100" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-stone-100 rounded w-1/2" />
                <div className="h-4 bg-stone-100 rounded w-3/4" />
                <div className="h-3 bg-stone-100 rounded w-1/3" />
                <div className="h-5 bg-stone-100 rounded w-1/4 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-stone-500">No products match your filters.</p>
          <button
            onClick={() => { setCategory(''); setMaxPrice('') }}
            className="text-sm text-stone-900 underline mt-2"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
