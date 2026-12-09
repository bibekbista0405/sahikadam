'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, Pencil, ExternalLink } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { VerificationBadge } from '@/components/verification-badge'

interface ServiceRow {
  id: string
  titleEn: string
  titleNe: string
  status: string
  verificationStatus: string
  categoryNameEn: string
  categorySlug: string
  departmentEn: string
  updatedAt: string
}

interface Category {
  slug: string
  nameEn: string
  nameNe: string
}

export function AdminServicesTable({
  services,
  categories,
}: {
  services: ServiceRow[]
  categories: Category[]
}) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string>('all')
  const [status, setStatus] = useState<string>('all')

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return services.filter((s) => {
      if (cat !== 'all' && s.categorySlug !== cat) return false
      if (status !== 'all' && s.status !== status) return false
      if (!query) return true
      return `${s.id} ${s.titleEn} ${s.titleNe} ${s.departmentEn}`.toLowerCase().includes(query)
    })
  }, [services, q, cat, status])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" aria-hidden="true" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services…" className="h-11 pl-9" />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="h-11 rounded-lg border border-brand-line bg-background px-3 text-sm"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.nameEn}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-11 rounded-lg border border-brand-line bg-background px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="pilot">Pilot</option>
          <option value="planned">Planned</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-x-auto scroll-thin">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-brand-line text-left text-xs uppercase tracking-wider text-brand-muted">
              <th className="py-2 pr-4 font-semibold">Title</th>
              <th className="py-2 pr-4 font-semibold">Category</th>
              <th className="py-2 pr-4 font-semibold">Status</th>
              <th className="py-2 pr-4 font-semibold">Verification</th>
              <th className="py-2 pr-4 font-semibold">Updated</th>
              <th className="py-2 pr-2 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-brand-line/60 last:border-0">
                <td className="py-3 pr-4">
                  <div className="font-semibold text-brand-ink">{s.titleEn}</div>
                  <div className="text-xs text-brand-muted">{s.id}</div>
                </td>
                <td className="py-3 pr-4 text-brand-muted">{s.categoryNameEn}</td>
                <td className="py-3 pr-4"><VerificationBadge status={s.status} /></td>
                <td className="py-3 pr-4"><VerificationBadge status={s.verificationStatus} /></td>
                <td className="py-3 pr-4 text-xs text-brand-muted">
                  {new Date(s.updatedAt).toLocaleDateString('en-GB')}
                </td>
                <td className="py-3 pr-2 text-right">
                  <Button asChild variant="ghost" size="sm" className="min-h-[40px]">
                    <Link href={`/admin/services/${s.id}/edit`}>
                      <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-brand-muted">No services match your filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
