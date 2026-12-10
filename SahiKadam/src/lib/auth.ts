// SahiKadam auth — NextAuth.js Credentials provider (email/password) with admin role.
// Uses bcryptjs for password hashing. Session is JWT-based (no DB session storage needed
// for SQLite).

import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export const authOptions: NextAuthOptions = {
  // JWT strategy keeps things simple with SQLite and avoids extra session tables.
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/admin/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = (credentials?.email || '').toString().trim().toLowerCase()
        const password = (credentials?.password || '').toString()
        if (!email || !password) return null
        const user = await db.user.findUnique({ where: { email } })
        if (!user) return null
        const ok = await bcrypt.compare(password, user.passwordHash)
        if (!ok) return null
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        } as unknown as { id: string; email: string; name: string; role: string }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Persist role on the token.
        const u = user as unknown as { id: string; email: string; name: string; role: string }
        token.id = u.id
        token.role = u.role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as { id?: string; role?: string }).id = token.id as string
        ;(session.user as { id?: string; role?: string }).role = token.role as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'sahikadam-dev-secret-change-in-production',
}

// Helper: hash a password using bcrypt.
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}
