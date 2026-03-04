import { NextRequest, NextResponse } from 'next/server'
import { productsStore } from '@/lib/store'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const category = searchParams.get('category') || undefined
  const minPrice = searchParams.get('min_price')
    ? parseFloat(searchParams.get('min_price')!)
    : undefined
  const maxPrice = searchParams.get('max_price')
    ? parseFloat(searchParams.get('max_price')!)
    : undefined

  const products = productsStore.list({ category, min_price: minPrice, max_price: maxPrice })

  return NextResponse.json(products)
}
