import type { Metadata } from 'next'
import { listPublishedServices } from '@/lib/services'
import { MyFiles } from '@/components/journey/my-files'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'My files' }

export default async function FilesPage() {
  const services = await listPublishedServices()
  return (
    <MyFiles
      services={services.map((s) => ({
        id: s.id,
        titleEn: s.titleEn,
        titleNe: s.titleNe,
        categoryEn: s.category.nameEn,
        categoryNe: s.category.nameNe,
        categorySlug: s.category.slug,
        departmentEn: s.departmentEn,
        departmentNe: s.departmentNe,
      }))}
    />
  )
}
