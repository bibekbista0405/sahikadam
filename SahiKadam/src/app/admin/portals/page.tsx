import Link from 'next/link'
import { db } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Plus } from 'lucide-react'
import { VerificationBadge } from '@/components/verification-badge'

export const dynamic = 'force-dynamic'

export default async function AdminPortalsPage() {
  const portals = await db.governmentPortal.findMany({
    orderBy: { hostname: 'asc' },
    include: { service: { select: { id: true, titleEn: true } } },
  })

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Portals</h1>
          <p className="mt-1 text-sm text-brand-muted">Government portal registry and verification.</p>
        </div>
        <Button asChild className="min-h-[44px]">
          <Link href="/admin/portals/new">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New portal
          </Link>
        </Button>
      </header>

      <Card>
        <CardContent className="p-4">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-brand-line text-left text-xs uppercase tracking-wider text-brand-muted">
                  <th className="py-2 pr-4 font-semibold">Hostname</th>
                  <th className="py-2 pr-4 font-semibold">Service</th>
                  <th className="py-2 pr-4 font-semibold">Verification</th>
                  <th className="py-2 pr-4 font-semibold">Verified by</th>
                  <th className="py-2 pr-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {portals.map((p) => (
                  <tr key={p.id} className="border-b border-brand-line/60 last:border-0">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-brand-ink">{p.hostname}</div>
                      <a href={p.officialUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-green hover:underline">
                        {p.officialUrl}
                      </a>
                    </td>
                    <td className="py-3 pr-4 text-brand-muted">{p.service?.titleEn ?? '—'}</td>
                    <td className="py-3 pr-4"><VerificationBadge status={p.verificationStatus} /></td>
                    <td className="py-3 pr-4 text-xs text-brand-muted">{p.verifiedBy ?? '—'}</td>
                    <td className="py-3 pr-2 text-right">
                      <Button asChild variant="ghost" size="sm" className="min-h-[40px]">
                        <Link href={`/admin/portals/${p.id}/edit`}>Edit</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
                {portals.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-brand-muted">No portals yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
