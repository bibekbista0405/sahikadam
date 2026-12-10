import { NextResponse } from 'next/server'
import { getPublishedService } from '@/lib/services'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const service = await getPublishedService(id)
  if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 404 })
  return NextResponse.json({ service })
}
