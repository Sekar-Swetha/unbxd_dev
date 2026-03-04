import { NextRequest, NextResponse } from 'next/server'
import { productsStore } from '@/lib/store'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const product = productsStore.find(parseInt(params.id))

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json(product)
}
