import { db } from '@/lib/db'
import { ServiceForm } from '@/components/admin/service-form'

export const dynamic = 'force-dynamic'

export default async function NewServicePage() {
  const categories = await db.serviceCategory.findMany({ orderBy: { displayOrder: 'asc' } })
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">New service</h1>
        <p className="mt-1 text-sm text-brand-muted">Create a bilingual service entry with full knowledge base.</p>
      </header>
      <ServiceForm
        categories={categories.map((c) => ({ id: c.id, nameEn: c.nameEn, nameNe: c.nameNe, slug: c.slug }))}
        mode="create"
      />
    </div>
  )
}
