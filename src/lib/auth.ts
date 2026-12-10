import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { getAuthSecret } from '@/lib/env'
import { hit, reset } from '@/lib/rateLimit'

export type Role = 'admin' | 'editor'
export const ROLES: readonly Role[] = ['admin', 'editor']

const LOGIN_LIMIT = 5
const LOGIN_WINDOW_MS = 15 * 60 * 1000

function clientIp(headers: Record<string, unknown> | undefined): string {
  const fwd = headers?.['x-forwarded-for']
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim()
  const real = headers?.['x-real-ip']
  return typeof real === 'string' && real ? real : 'unknown'
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/admin/login' },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        const email = String(credentials?.email || '').trim().toLowerCase()
        const password = String(credentials?.password || '')
        if (!email || !password) return null

        const ipKey = `login:ip:${clientIp(req?.headers as Record<string, unknown> | undefined)}`
        const emailKey = `login:email:${email}`
        const byIp = hit(ipKey, LOGIN_LIMIT * 4, LOGIN_WINDOW_MS)
        const byEmail = hit(emailKey, LOGIN_LIMIT, LOGIN_WINDOW_MS)
        if (!byIp.allowed || !byEmail.allowed) throw new Error('TooManyAttempts')

        const user = await db.user.findUnique({ where: { email } })
        const ok = user ? await bcrypt.compare(password, user.passwordHash) : false
        if (!user || !ok || !ROLES.includes(user.role as Role)) return null

        reset(emailKey)
        return { id: user.id, email: user.email, name: user.name, role: user.role } as never
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as { id: string; role: string }
        token.id = u.id
        token.role = u.role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as { id?: string; role?: string }
        u.id = token.id as string
        u.role = token.role as string
      }
      return session
    },
  },
  // Read lazily so `next build` can run without the production secret.
  get secret() {
    return getAuthSecret()
  },
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12)
}
