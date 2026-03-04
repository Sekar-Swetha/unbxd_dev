import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 mb-10">
          <div className="sm:col-span-1">
            <p className="text-white font-semibold tracking-widest uppercase text-sm mb-2">
              Unboxd
            </p>
            <p className="text-sm leading-relaxed">
              A trusted marketplace for verified cosmetic resale. Safe,
              transparent, sustainable.
            </p>
          </div>

          <div>
            <p className="text-white text-sm font-medium mb-3">Sell</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/sell" className="hover:text-white transition-colors">
                  Submit a product
                </Link>
              </li>
              <li>
                <Link href="/sell/track" className="hover:text-white transition-colors">
                  Track your submission
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-white text-sm font-medium mb-3">Buy</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  Browse products
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-white text-sm font-medium mb-3">Platform</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin panel
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-700 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© {new Date().getFullYear()} Unboxd. Prototype build.</p>
          <p>All listed products have passed Unboxd safety assessment.</p>
        </div>
      </div>
    </footer>
  )
}
