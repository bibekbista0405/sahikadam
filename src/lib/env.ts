const DEV_SECRET = 'sahikadam-dev-only-secret-not-for-production'

// The same value must be visible to the Node runtime (NextAuth) and the edge
// runtime (middleware), so the development fallback is a constant, and
// production refuses to run without a real secret.
export function getAuthSecret(): string {
  const s = process.env.NEXTAUTH_SECRET
  if (s && s.length >= 32) return s
  if (process.env.NODE_ENV === 'production') {
    throw new Error('NEXTAUTH_SECRET must be set to at least 32 characters in production.')
  }
  return s || DEV_SECRET
}
