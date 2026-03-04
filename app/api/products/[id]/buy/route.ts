import { NextRequest, NextResponse } from 'next/server'
import { productsStore, submissionsStore, ordersStore } from '@/lib/store'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const productId = parseInt(params.id)
    const body = await req.json()

    if (!body.buyer_name || !body.buyer_email) {
      return NextResponse.json(
        { error: 'Buyer name and email are required' },
        { status: 400 }
      )
    }

    const product = productsStore.find(productId)

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    if (!product.is_available) {
      return NextResponse.json(
        { error: 'Product is no longer available' },
        { status: 409 }
      )
    }

    // Mark product as sold
    productsStore.update(productId, { is_available: false })

    // Update the related submission status if linked
    if (product.submission_id) {
      submissionsStore.update(product.submission_id, { status: 'sold' })
    }

    // Create order
    const order = ordersStore.create({
      product_id: productId,
      buyer_name: body.buyer_name,
      buyer_email: body.buyer_email,
      amount: product.sell_price,
      status: 'confirmed',
    })

    return NextResponse.json(order, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
