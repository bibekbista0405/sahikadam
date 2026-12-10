import { Briefcase, Car, FileText, GraduationCap, HeartHandshake, IdCard, Map, Plane, Receipt, ScrollText, Store, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = {
  passport: Plane,
  identity: IdCard,
  citizenship: ScrollText,
  transport: Car,
  tax: Receipt,
  business: Store,
  land: Map,
  education: GraduationCap,
  social: HeartHandshake,
  labour: Briefcase,
}

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug] ?? FileText
  return (
    <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-wash text-ink', className)} aria-hidden="true">
      <Icon className="h-[22px] w-[22px]" strokeWidth={2} />
    </span>
  )
}
