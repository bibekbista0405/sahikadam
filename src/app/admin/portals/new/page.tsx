import { db } from '@/lib/db'
import { PortalForm } from '@/components/admin/portal-form'

export const dynamic = 'force-dynamic'

export default async function NewPortalPage() {
  const services = await db.service.findMany({ select: { id: true, titleEn: true }, orderBy: { titleEn: 'asc' } })
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">New portal</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Add a government website to the registry. Only admins can mark it verified, and only after checking ownership.
        </p>
      </header>
      <PortalForm services={services} mode="create" />
    </div>
  )
}
