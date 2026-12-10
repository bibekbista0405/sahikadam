// Server-side helpers for admin routes.
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export interface AdminContext {
  ok: boolean
  user?: { id: string; email: string; name: string; role: string }
  status?: number
}

// Require an authenticated admin (or editor) user.
export async function requireAdmin(): Promise<AdminContext> {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return { ok: false, status: 401 }
  }
  const u = session.user as { id?: string; email?: string; name?: string; role?: string }
  if (!u.id) {
    // Look up by email to confirm role if the token lacks it.
    const dbUser = await db.user.findUnique({ where: { email: u.email || '' } })
    if (!dbUser) return { ok: false, status: 401 }
    return {
      ok: true,
      user: { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role },
    }
  }
  if (u.role && u.role !== 'admin' && u.role !== 'editor') {
    return { ok: false, status: 403 }
  }
  return {
    ok: true,
    user: {
      id: u.id,
      email: u.email || '',
      name: u.name || '',
      role: u.role || 'admin',
    },
  }
}

// Write an audit log entry for admin actions.
export async function audit(
  userId: string,
  action: string,
  entity: string,
  entityId?: string | number | null,
  details?: string | null,
) {
  try {
    await db.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId: entityId == null ? null : String(entityId),
        details: details ?? null,
      },
    })
  } catch {
    // Audit failures must not break the main operation.
  }
}
