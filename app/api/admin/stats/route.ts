import { NextResponse } from 'next/server'
import { submissionsStore, productsStore, ordersStore } from '@/lib/store'

export async function GET() {
  const submissions = submissionsStore.list()
  const products = productsStore.list({ })
  const allProducts = productsStore.list({})
  const orders = ordersStore.list()

  const pending = submissions.filter((s) => s.status === 'pending').length
  const listed = submissions.filter((s) => s.status === 'listed').length
  const sold = orders.length
  const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0)

  return NextResponse.json({
    total_submissions: submissions.length,
    pending_review: pending,
    currently_listed: listed,
    total_sold: sold,
    total_revenue: totalRevenue,
  })
}
