import { NextRequest, NextResponse } from 'next/server'
import { submissionsStore } from '@/lib/store'

export async function GET(
  _req: NextRequest,
  { params }: { params: { code: string } }
) {
  const submission = submissionsStore.findByCode(params.code.toUpperCase())

  if (!submission) {
    return NextResponse.json(
      { error: 'Submission not found' },
      { status: 404 }
    )
  }

  return NextResponse.json(submission)
}
