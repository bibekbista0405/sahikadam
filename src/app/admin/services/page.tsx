import Link from 'next/link'
import { db } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Plus } from 'lucide-react'
import { AdminServicesTable } from '@/components/admin/admin-services-table'

export const dynamic = 'force-dynamic'

export default async function AdminServicesPage() {
  const [services, categories] = await Promise.all([
    db.service.findMany({
      include: { category: true },
      orderBy: { titleEn: 'asc' },
    }),
    db.serviceCategory.findMany({ orderBy: { displayOrder: 'asc' } }),
  ])

  const data = services.map((s) => ({
    id: s.id,
    titleEn: s.titleEn,
    titleNe: s.titleNe,
    status: s.status,
    verificationStatus: s.verificationStatus,
    categoryNameEn: s.category.nameEn,
    categorySlug: s.category.slug,
    departmentEn: s.departmentEn,
    updatedAt: s.updatedAt.toISOString(),
  }))

  const cats = categories.map((c) => ({ slug: c.slug, nameEn: c.nameEn, nameNe: c.nameNe }))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Services</h1>
          <p className="mt-1 text-sm text-brand-muted">Create, edit and verify government service entries.</p>
        </div>
        <Button asChild className="min-h-[44px]">
          <Link href="/admin/services/new">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New service
          </Link>
        </Button>
      </header>

      <Card>
        <CardContent className="p-4">
          <AdminServicesTable services={data} categories={cats} />
        </CardContent>
      </Card>
    </div>
  )
}
