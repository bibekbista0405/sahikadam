import type { Prisma } from '@prisma/client'
import { db } from '@/lib/db'

export interface DocItem { name: string; description: string }

export interface KnowledgeBase {
  requiredDocsEn: DocItem[]
  requiredDocsNe: DocItem[]
  eligibilityEn: string
  eligibilityNe: string
  feesEn: string
  feesNe: string
  processStepsEn: string[]
  processStepsNe: string[]
  processingTimeEn: string
  processingTimeNe: string
}

export interface PublicPortal { id: number; hostname: string; officialUrl: string; verificationStatus: string }

export interface PublicService {
  id: string
  titleEn: string
  titleNe: string
  descriptionEn: string
  descriptionNe: string
  status: string
  departmentEn: string
  departmentNe: string
  officialUrl: string
  verificationStatus: string
  lastVerifiedAt: string | null
  updatedAt: string
  category: { slug: string; nameEn: string; nameNe: string }
  processingTimeEn: string
  processingTimeNe: string
}

export interface PublicServiceDetail extends PublicService {
  knowledgeBase: KnowledgeBase
  portals: PublicPortal[]
}

function parseArray<T>(raw: string | null, guard: (x: unknown) => x is T): T[] {
  if (!raw) return []
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? v.filter(guard) : []
  } catch {
    return []
  }
}

const isString = (x: unknown): x is string => typeof x === 'string'
const isDoc = (x: unknown): x is DocItem =>
  !!x && typeof x === 'object' && typeof (x as DocItem).name === 'string' &&
  (typeof (x as DocItem).description === 'string' || (x as DocItem).description === undefined)

type Row = Prisma.ServiceGetPayload<{ include: { category: true; portals: true } }>
type ListRow = Prisma.ServiceGetPayload<{ include: { category: true } }>

function toSummary(s: ListRow): PublicService {
  return {
    id: s.id,
    titleEn: s.titleEn,
    titleNe: s.titleNe,
    descriptionEn: s.descriptionEn,
    descriptionNe: s.descriptionNe,
    status: s.status,
    departmentEn: s.departmentEn,
    departmentNe: s.departmentNe,
    officialUrl: s.officialUrl,
    verificationStatus: s.verificationStatus,
    lastVerifiedAt: s.lastVerifiedAt?.toISOString() ?? null,
    updatedAt: s.updatedAt.toISOString(),
    category: { slug: s.category.slug, nameEn: s.category.nameEn, nameNe: s.category.nameNe },
    processingTimeEn: s.processingTimeEn,
    processingTimeNe: s.processingTimeNe,
  }
}

function toDetail(s: Row): PublicServiceDetail {
  return {
    ...toSummary(s),
    knowledgeBase: {
      requiredDocsEn: parseArray(s.requiredDocsEn, isDoc).map((d) => ({ name: d.name, description: d.description ?? '' })),
      requiredDocsNe: parseArray(s.requiredDocsNe, isDoc).map((d) => ({ name: d.name, description: d.description ?? '' })),
      eligibilityEn: s.eligibilityEn,
      eligibilityNe: s.eligibilityNe,
      feesEn: s.feesEn,
      feesNe: s.feesNe,
      processStepsEn: parseArray(s.processStepsEn, isString),
      processStepsNe: parseArray(s.processStepsNe, isString),
      processingTimeEn: s.processingTimeEn,
      processingTimeNe: s.processingTimeNe,
    },
    portals: s.portals.map((p) => ({
      id: p.id,
      hostname: p.hostname,
      officialUrl: p.officialUrl,
      verificationStatus: p.verificationStatus,
    })),
  }
}

export async function listPublishedServices(): Promise<PublicService[]> {
  const rows = await db.service.findMany({
    where: { status: 'published' },
    include: { category: true },
    orderBy: { titleEn: 'asc' },
  })
  return rows.map(toSummary)
}

export async function listPublishedServiceDetails(): Promise<PublicServiceDetail[]> {
  const rows = await db.service.findMany({
    where: { status: 'published' },
    include: { category: true, portals: true },
    orderBy: { titleEn: 'asc' },
  })
  return rows.map(toDetail)
}

export async function getPublishedService(id: string): Promise<PublicServiceDetail | null> {
  const s = await db.service.findFirst({
    where: { id, status: 'published' },
    include: { category: true, portals: true },
  })
  return s ? toDetail(s) : null
}

export async function listCategories() {
  return db.serviceCategory.findMany({ orderBy: { displayOrder: 'asc' }, select: { slug: true, nameEn: true, nameNe: true } })
}
