import { NextRequest, NextResponse } from 'next/server'
import { submissionsStore } from '@/lib/store'
import { Category, Condition } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const required = [
      'seller_name',
      'seller_email',
      'product_name',
      'brand',
      'category',
      'condition',
      'description',
      'original_price',
      'expiry_date',
    ]

    for (const field of required) {
      if (!body[field] && body[field] !== 0) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    const submission = submissionsStore.create({
      seller_name: body.seller_name,
      seller_email: body.seller_email,
      product_name: body.product_name,
      brand: body.brand,
      category: body.category as Category,
      condition: body.condition as Condition,
      description: body.description,
      original_price: parseFloat(body.original_price),
      expiry_date: body.expiry_date,
      batch_code: body.batch_code || undefined,
      image_url: body.image_url || undefined,
    })

    return NextResponse.json(submission, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
