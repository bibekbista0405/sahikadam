'use client'

import { CheckCircle2, AlertTriangle, XCircle, ShieldQuestion } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language-provider'

type Status = 'verified' | 'needs_verification' | 'rejected' | 'pilot' | 'planned' | 'published' | 'archived'

const MAP: Record<Status, { en: string; ne: string; cls: string; Icon: typeof CheckCircle2 }> = {
  verified: {
    en: 'Verified',
    ne: 'पुष्टि भएको',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  needs_verification: {
    en: 'Needs verification',
    ne: 'पुष्टि चाहियो',
    cls: 'bg-amber-100 text-amber-800 border-amber-200',
    Icon: AlertTriangle,
  },
  rejected: {
    en: 'Rejected',
    ne: 'अस्वीकृत',
    cls: 'bg-rose-100 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
  pilot: {
    en: 'Pilot',
    ne: 'पाइलट',
    cls: 'bg-sky-100 text-sky-800 border-sky-200',
    Icon: ShieldQuestion,
  },
  planned: {
    en: 'Planned',
    ne: 'योजना',
    cls: 'bg-violet-100 text-violet-800 border-violet-200',
    Icon: ShieldQuestion,
  },
  published: {
    en: 'Published',
    ne: 'प्रकाशित',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  archived: {
    en: 'Archived',
    ne: 'संग्रहित',
    cls: 'bg-gray-100 text-gray-700 border-gray-200',
    Icon: XCircle,
  },
}

export function VerificationBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const { lang } = useLanguage()
  const key = (MAP[status as Status] ? status : 'needs_verification') as Status
  const entry = MAP[key]
  const label = lang === 'en' ? entry.en : entry.ne
  const Icon = entry.Icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        entry.cls,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
