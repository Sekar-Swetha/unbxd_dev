import { NextRequest, NextResponse } from 'next/server'
import { submissionsStore, productsStore } from '@/lib/store'
import { AdminReviewPayload } from '@/lib/types'

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    const body: AdminReviewPayload = await req.json()

    const submission = submissionsStore.find(id)

    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      )
    }

    if (body.safety_approved && body.buy_price && body.sell_price) {
      // Approve: update submission and create product listing
      const updated = submissionsStore.update(id, {
        status: 'listed',
        safety_approved: true,
        safety_notes: body.safety_notes,
        buy_price: body.buy_price,
        sell_price: body.sell_price,
        trust_score: body.trust_score,
      })

      productsStore.create({
        submission_id: id,
        name: submission.product_name,
        brand: submission.brand,
        category: submission.category,
        description: submission.description,
        condition: submission.condition,
        original_price: submission.original_price,
        sell_price: body.sell_price,
        trust_score: body.trust_score ?? 80,
        image_url: submission.image_url,
        expiry_date: submission.expiry_date,
        is_available: true,
        is_auction: false,
      })

      return NextResponse.json(updated)
    } else {
      // Reject
      const updated = submissionsStore.update(id, {
        status: 'rejected',
        safety_approved: false,
        safety_notes: body.safety_notes,
        rejection_reason: body.rejection_reason,
        trust_score: undefined,
      })

      return NextResponse.json(updated)
    }
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
