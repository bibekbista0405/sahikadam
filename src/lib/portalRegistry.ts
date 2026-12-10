// Portal detection and resolution for SahiKadam.
// IMPORTANT: A hostname ending in ".gov.np" only indicates the domain pattern —
// it does NOT mean the portal is verified. Always check the portal registry.

import { db } from '@/lib/db'

export interface ResolvedPortal {
  hostname: string
  matchedHostname?: string
  officialUrl?: string
  verificationStatus: string // verified | needs_verification | rejected
  serviceId?: string | null
  domainClass: 'gov-np-pattern' | 'other-domain'
  inRegistry: boolean
}

// Normalize a hostname: lowercase, strip a single trailing dot, drop port if present.
export function normalizeHostname(input: string): string {
  if (!input) return ''
  let host = String(input).trim().toLowerCase()
  // Strip protocol if accidentally included.
  host = host.replace(/^https?:\/\//, '')
  // Strip path and port.
  host = host.split('/')[0].split(':')[0]
  // Strip a single trailing dot.
  if (host.endsWith('.')) host = host.slice(0, -1)
  return host
}

// Classify a hostname by its domain pattern.
// "gov-np-pattern" => hostname ends with ".gov.np" OR equals "gov.np".
// "other-domain" => anything else.
export function classifyDomain(hostname: string): 'gov-np-pattern' | 'other-domain' {
  const h = normalizeHostname(hostname)
  if (!h) return 'other-domain'
  if (h === 'gov.np' || h.endsWith('.gov.np')) return 'gov-np-pattern'
  return 'other-domain'
}

// Resolve a hostname against the portal registry, walking up to parent
// domains so "www.example.gov.np" resolves to a registered "example.gov.np".
// The registry is the only source of verification; ".gov.np" alone is not.
export async function resolvePortal(hostname: string): Promise<ResolvedPortal> {
  const h = normalizeHostname(hostname)
  const domainClass = classifyDomain(h)
  if (!h || h.length > 253) {
    return { hostname: h, domainClass, verificationStatus: 'needs_verification', inRegistry: false }
  }
  const labels = h.split('.')
  const candidates: string[] = []
  for (let i = 0; i <= labels.length - 2; i++) candidates.push(labels.slice(i).join('.'))
  const portals = await db.governmentPortal.findMany({
    where: { hostname: { in: candidates } },
    select: { hostname: true, officialUrl: true, verificationStatus: true, serviceId: true },
  })
  const portal = candidates.map((c) => portals.find((p) => p.hostname === c)).find(Boolean)
  if (!portal) {
    return { hostname: h, domainClass, verificationStatus: 'needs_verification', inRegistry: false }
  }
  return {
    hostname: h,
    matchedHostname: portal.hostname,
    officialUrl: portal.officialUrl,
    verificationStatus: portal.verificationStatus,
    serviceId: portal.serviceId,
    domainClass,
    inRegistry: true,
  }
}
