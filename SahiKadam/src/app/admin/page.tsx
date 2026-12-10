import Link from 'next/link'
import { db } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Globe, BookMarked, ShieldCheck, AlertTriangle, ScrollText } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const [serviceCount, portalCount, ruleCount, auditCount, services, portals] = await Promise.all([
    db.service.count(),
    db.governmentPortal.count(),
    db.formFieldRule.count(),
    db.auditLog.count(),
    db.service.findMany({ select: { id: true, titleEn: true, verificationStatus: true }, take: 5, orderBy: { updatedAt: 'desc' } }),
    db.governmentPortal.findMany({ select: { id: true, hostname: true, verificationStatus: true }, take: 5, orderBy: { updatedAt: 'desc' } }),
  ])

  const verifiedServices = await db.service.count({ where: { verificationStatus: 'verified' } })
  const needsVerificationServices = await db.service.count({ where: { verificationStatus: 'needs_verification' } })
  const verifiedPortals = await db.governmentPortal.count({ where: { verificationStatus: 'verified' } })
  const needsVerificationPortals = await db.governmentPortal.count({ where: { verificationStatus: 'needs_verification' } })

  const stats = [
    { label: 'Services', value: serviceCount, Icon: FileText, href: '/admin/services' },
    { label: 'Portals', value: portalCount, Icon: Globe, href: '/admin/portals' },
    { label: 'Field rules', value: ruleCount, Icon: BookMarked, href: '/admin/rules' },
    { label: 'Audit entries', value: auditCount, Icon: ScrollText, href: '/admin/audit' },
  ]

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-brand-muted">Manage SahiKadam content, verification and rules.</p>
      </header>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.Icon
          return (
            <Link
              key={s.label}
              href={s.href}
              className="group rounded-2xl border border-brand-line bg-card p-5 shadow-sm transition hover:border-brand-green/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green-dark">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-3xl font-extrabold text-brand-ink">{s.value}</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-brand-muted group-hover:text-brand-green-dark">{s.label}</p>
            </Link>
          )
        })}
      </div>

      {/* Verification summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-brand-green" aria-hidden="true" />
              Service verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-xs font-semibold text-emerald-700">Verified</p>
                <p className="text-2xl font-extrabold text-emerald-900">{verifiedServices}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-700">Needs verification</p>
                <p className="text-2xl font-extrabold text-amber-900">{needsVerificationServices}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-5 w-5 text-brand-green" aria-hidden="true" />
              Portal verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-xs font-semibold text-emerald-700">Verified</p>
                <p className="text-2xl font-extrabold text-emerald-900">{verifiedPortals}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-700">Needs verification</p>
                <p className="text-2xl font-extrabold text-amber-900">{needsVerificationPortals}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent items */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recently updated services</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-brand-line">
              {services.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <Link href={`/admin/services/${s.id}/edit`} className="font-semibold text-brand-ink hover:text-brand-green-dark">
                    {s.titleEn}
                  </Link>
                  <span className="text-xs text-brand-muted">{s.verificationStatus}</span>
                </li>
              ))}
              {services.length === 0 && <li className="py-4 text-sm text-brand-muted">No services yet.</li>}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recently updated portals</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-brand-line">
              {portals.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <Link href={`/admin/portals/${p.id}/edit`} className="font-semibold text-brand-ink hover:text-brand-green-dark">
                    {p.hostname}
                  </Link>
                  <span className="text-xs text-brand-muted">{p.verificationStatus}</span>
                </li>
              ))}
              {portals.length === 0 && <li className="py-4 text-sm text-brand-muted">No portals yet.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
