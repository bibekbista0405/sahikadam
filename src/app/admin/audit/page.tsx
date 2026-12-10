import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function AdminAuditPage() {
  const session = await getServerSession(authOptions)
  const id = (session?.user as { id?: string } | undefined)?.id
  const user = id ? await db.user.findUnique({ where: { id } }) : null
  if (user?.role !== 'admin') {
    return <p className="text-sm text-brand-muted">Only admins can view the audit log.</p>
  }
  const entries = await db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })
  const users = await db.user.findMany({ where: { id: { in: [...new Set(entries.map((e) => e.userId))] } }, select: { id: true, email: true } })
  const emailOf = new Map(users.map((u) => [u.id, u.email]))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">Audit log</h1>
        <p className="mt-1 text-sm text-brand-muted">The latest 200 changes made in the admin.</p>
      </header>
      <Card>
        <CardContent className="p-4">
          {entries.length === 0 ? (
            <p className="text-sm text-brand-muted">No changes recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-brand-line text-left text-brand-muted">
                    <th className="py-2 pr-4 font-semibold">When</th>
                    <th className="py-2 pr-4 font-semibold">Who</th>
                    <th className="py-2 pr-4 font-semibold">Action</th>
                    <th className="py-2 pr-4 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.id} className="border-b border-brand-line last:border-0">
                      <td className="whitespace-nowrap py-2 pr-4">{e.createdAt.toISOString().replace('T', ' ').slice(0, 16)}</td>
                      <td className="py-2 pr-4">{emailOf.get(e.userId) ?? e.userId}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{e.action}</td>
                      <td className="py-2 pr-4">{e.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
