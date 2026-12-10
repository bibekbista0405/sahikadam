import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPublishedService } from '@/lib/services'
import { ServiceJourney } from '@/components/journey/service-journey'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getPublishedService((await params).id)
  return s ? { title: `${s.titleEn} · ${s.titleNe}`, description: s.descriptionEn } : { title: 'Service not found' }
}

export default async function ServicePage({ params }: Props) {
  const service = await getPublishedService((await params).id)
  if (!service) notFound()
  return <ServiceJourney service={service} />
}
