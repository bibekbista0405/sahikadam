import { z } from 'zod'
import { GROUP_KEYS } from '@/lib/rules/types'

export const SERVICE_STATUSES = ['pilot', 'planned', 'published', 'archived'] as const
export const VERIFICATION_STATUSES = ['verified', 'needs_verification', 'rejected'] as const

const text = (max: number) => z.string().trim().max(max)
const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    try {
      return new URL(v).protocol === 'https:'
    } catch {
      return false
    }
  }, 'Must be an https:// URL')

const jsonArray = z.string().max(20_000).refine((v) => {
  try {
    return Array.isArray(JSON.parse(v))
  } catch {
    return false
  }
}, 'Must be a JSON array')

const optionalDate = z
  .union([z.string().trim().max(40), z.null()])
  .transform((v) => (v ? new Date(v) : null))
  .refine((d) => d === null || !Number.isNaN(d.getTime()), 'Invalid date')

export const serviceCreateSchema = z.object({
  id: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, digits and dashes'),
  categoryId: z.coerce.number().int().positive(),
  titleEn: text(200).min(1),
  titleNe: text(200).min(1),
  descriptionEn: text(4000),
  descriptionNe: text(4000),
  status: z.enum(SERVICE_STATUSES).default('planned'),
  departmentEn: text(200),
  departmentNe: text(200),
  officialUrl: httpsUrl,
  verificationStatus: z.enum(VERIFICATION_STATUSES).default('needs_verification'),
  requiredDocsEn: jsonArray.default('[]'),
  requiredDocsNe: jsonArray.default('[]'),
  eligibilityEn: text(4000).default(''),
  eligibilityNe: text(4000).default(''),
  feesEn: text(2000).default(''),
  feesNe: text(2000).default(''),
  processStepsEn: jsonArray.default('[]'),
  processStepsNe: jsonArray.default('[]'),
  processingTimeEn: text(500).default(''),
  processingTimeNe: text(500).default(''),
  lastVerifiedAt: optionalDate.optional(),
})

export const serviceUpdateSchema = serviceCreateSchema.omit({ id: true }).partial()

const hostname = z
  .string()
  .trim()
  .toLowerCase()
  .transform((v) => v.replace(/\.$/, ''))
  .refine((v) => /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(v), 'Invalid hostname')

export const portalCreateSchema = z.object({
  hostname,
  officialUrl: httpsUrl,
  ownershipSource: z.union([text(1000), z.null()]).optional(),
  verificationStatus: z.enum(VERIFICATION_STATUSES).default('needs_verification'),
  serviceId: z.union([z.string().trim().max(60), z.null()]).optional(),
})

export const portalUpdateSchema = portalCreateSchema.partial()

const pattern = z.string().max(500).refine((v) => {
  try {
    new RegExp(v, 'i')
    return true
  } catch {
    return false
  }
}, 'Invalid regular expression')

export const fieldRuleSchema = z.object({
  groupKey: z.enum(GROUP_KEYS as unknown as [string, ...string[]]),
  labelPatterns: pattern,
  excludePatterns: pattern.default(''),
  titleEn: text(200).min(1),
  titleNe: text(200).min(1),
  explanationEn: text(2000),
  explanationNe: text(2000),
  exampleEn: z.union([text(300), z.null()]).optional(),
  exampleNe: z.union([text(300), z.null()]).optional(),
  checksEn: jsonArray.default('[]'),
  checksNe: jsonArray.default('[]'),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
})

export const validationRuleSchema = z.object({
  fieldKey: z.string().trim().min(1).max(60).regex(/^[a-z0-9_]+$/),
  pattern,
  descriptionEn: text(1000),
  descriptionNe: text(1000),
  errorEn: text(500),
  errorNe: text(500),
})

export function zodMessage(e: z.ZodError): string {
  return e.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ')
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json()
  } catch {
    return Symbol.for('invalid-json')
  }
}
