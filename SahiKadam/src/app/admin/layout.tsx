import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { LayoutDashboard, LogOut } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { AdminNav } from '@/components/admin/admin-nav'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
      <aside className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-20 rounded-2xl border border-brand-line bg-card p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green text-white">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="text-sm font-extrabold text-brand-ink">Admin</span>
              <span className="truncate text-[11px] text-brand-muted">{user?.email}</span>
            </div>
          </div>
          <AdminNav />
          <div className="mt-4 border-t border-brand-line pt-3">
            <Link
              href="/api/auth/signout"
              className="inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-brand-muted hover:bg-brand-green-soft"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Link>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {/* Mobile top nav */}
        <div className="mb-4 md:hidden">
          <AdminNav horizontal />
        </div>
        {children}
      </div>
    </div>
  )
}
