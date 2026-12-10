import type { Metadata } from 'next'
import { listPublishedServices, listCategories } from '@/lib/services'
import { ServicesExplorer } from '@/components/public/services-explorer'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Services' }

export default async function ServicesPage() {
  const [services, categories] = await Promise.all([listPublishedServices(), listCategories()])
  const data = services.map((s) => ({
    id: s.id,
    titleEn: s.titleEn,
    titleNe: s.titleNe,
    categoryEn: s.category.nameEn,
    categoryNe: s.category.nameNe,
    categorySlug: s.category.slug,
    departmentEn: s.departmentEn,
    departmentNe: s.departmentNe,
    descriptionEn: s.descriptionEn,
    descriptionNe: s.descriptionNe,
  }))
  const used = new Set(data.map((d) => d.categorySlug))
  return <ServicesExplorer services={data} categories={categories.filter((c) => used.has(c.slug))} />
}
