import { listPublishedServices } from '@/lib/services'
import { HomeView } from '@/components/home/home-view'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const services = await listPublishedServices()
  return <HomeView services={services.map(toFile)} />
}

function toFile(s: Awaited<ReturnType<typeof listPublishedServices>>[number]) {
  return {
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
  }
}
