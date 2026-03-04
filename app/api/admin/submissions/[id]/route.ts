import { NextRequest, NextResponse } from 'next/server'
import { submissionsStore } from '@/lib/store'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const submission = submissionsStore.find(parseInt(params.id))

  if (!submission) {
    return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  }

  return NextResponse.json(submission)
}
