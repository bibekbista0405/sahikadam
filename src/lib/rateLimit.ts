// Fixed-window in-memory limiter. Per process only: behind several instances
// use a shared store instead.
interface Bucket { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()
const MAX_KEYS = 10_000

export function hit(key: string, limit: number, windowMs: number, now = Date.now()): { allowed: boolean; retryAfterMs: number } {
  let b = buckets.get(key)
  if (!b || b.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k)
      if (buckets.size >= MAX_KEYS) buckets.clear()
    }
    b = { count: 0, resetAt: now + windowMs }
    buckets.set(key, b)
  }
  b.count++
  return { allowed: b.count <= limit, retryAfterMs: Math.max(0, b.resetAt - now) }
}

export function reset(key: string) {
  buckets.delete(key)
}
