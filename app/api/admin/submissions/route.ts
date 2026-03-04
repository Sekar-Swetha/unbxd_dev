import { NextRequest, NextResponse } from 'next/server'
import { submissionsStore } from '@/lib/store'
import { SubmissionStatus } from '@/lib/types'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') as SubmissionStatus | null

  let submissions = submissionsStore.list()

  if (status) {
    submissions = submissions.filter((s) => s.status === status)
  }

  // Sort: pending first, then by date desc
  submissions.sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1
    if (a.status !== 'pending' && b.status === 'pending') return 1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return NextResponse.json(submissions)
}
