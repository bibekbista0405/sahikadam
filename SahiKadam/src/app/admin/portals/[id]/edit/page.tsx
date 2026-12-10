import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { PortalForm } from '@/components/admin/portal-form'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditPortalPage({ params }: PageProps) {
  const { id } = await params
  const portalId = Number(id)
  if (!Number.isInteger(portalId)) notFound()
  const [portal, services] = await Promise.all([
    db.governmentPortal.findUnique({ where: { id: portalId } }),
    db.service.findMany({ select: { id: true, titleEn: true }, orderBy: { titleEn: 'asc' } }),
  ])
  if (!portal) notFound()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Edit portal</h1>
        <p className="mt-1 text-sm text-brand-muted">{portal.hostname}</p>
      </header>
      <PortalForm
        services={services.map((s) => ({ id: s.id, titleEn: s.titleEn }))}
        mode="edit"
        initial={{
          id: portal.id,
          hostname: portal.hostname,
          officialUrl: portal.officialUrl,
          ownershipSource: portal.ownershipSource ?? '',
          verificationStatus: portal.verificationStatus,
          serviceId: portal.serviceId ?? '',
          verifiedBy: portal.verifiedBy ?? '',
        }}
      />
    </div>
  )
}
