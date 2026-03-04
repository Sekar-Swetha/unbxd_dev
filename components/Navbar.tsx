'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()

  const isActive = (href: string) =>
    pathname === href
      ? 'text-stone-900 font-medium'
      : 'text-stone-500 hover:text-stone-900'

  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-base font-semibold tracking-widest uppercase text-stone-900">
          Unboxd
        </Link>

        <nav className="hidden sm:flex items-center gap-7 text-sm">
          <Link href="/shop" className={isActive('/shop')}>
            Shop
          </Link>
          <Link href="/sell" className={isActive('/sell')}>
            Sell to Us
          </Link>
          <Link href="/sell/track" className={isActive('/sell/track')}>
            Track
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/shop"
            className="hidden sm:inline-flex btn-primary text-xs px-4 py-2"
          >
            Browse products
          </Link>
          <Link
            href="/admin"
            className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  )
}
