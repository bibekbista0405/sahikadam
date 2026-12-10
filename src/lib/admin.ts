import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, ROLES, type Role } from '@/lib/auth'
import { db } from '@/lib/db'

export interface AdminUser { id: string; email: string; name: string; role: Role }

export type AdminContext =
  | { ok: true; user: AdminUser }
  | { ok: false; status: 401 | 403; response: NextResponse }

const RANK: Record<Role, number> = { editor: 1, admin: 2 }

function deny(status: 401 | 403): AdminContext {
  const error = status === 401 ? 'Sign in required.' : 'Your role cannot do this.'
  return { ok: false, status, response: NextResponse.json({ error }, { status }) }
}

// Editors create and edit content. Only admins delete, verify portals or
// change rules. The role is re-read from the database so a demoted user loses
// access before their token expires.
export async function requireRole(min: Role = 'editor'): Promise<AdminContext> {
  const session = await getServerSession(authOptions)
  const id = (session?.user as { id?: string } | undefined)?.id
  if (!id) return deny(401)
  const user = await db.user.findUnique({ where: { id } })
  if (!user || !ROLES.includes(user.role as Role)) return deny(401)
  const role = user.role as Role
  if (RANK[role] < RANK[min]) return deny(403)
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, role } }
}

export async function audit(
  userId: string,
  action: string,
  entity: string,
  entityId?: string | number | null,
  details?: string | null,
) {
  try {
    await db.auditLog.create({
      data: { userId, action, entity, entityId: entityId == null ? null : String(entityId), details: details ?? null },
    })
  } catch (e) {
    console.error('[audit] write failed', e)
  }
}
