import { NextResponse } from 'next/server'

import { getStatusSnapshot, type StatusSnapshot } from '@/lib/status'

export async function GET(): Promise<NextResponse<StatusSnapshot>> {
  return NextResponse.json(getStatusSnapshot())
}
