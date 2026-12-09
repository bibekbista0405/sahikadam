'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

interface Category {
  id: number
  nameEn: string
  nameNe: string
  slug: string
}

interface ServiceInitial {
  id: string
  categoryId: number
  titleEn: string
  titleNe: string
  descriptionEn: string
  descriptionNe: string
  status: string
  departmentEn: string
  departmentNe: string
  officialUrl: string
  verificationStatus: string
  requiredDocsEn: string
  requiredDocsNe: string
  eligibilityEn: string
  eligibilityNe: string
  feesEn: string
  feesNe: string
  processStepsEn: string
  processStepsNe: string
  processingTimeEn: string
  processingTimeNe: string
  lastVerifiedAt: string
}

export function ServiceForm({
  categories,
  mode,
  initial,
}: {
  categories: Category[]
  mode: 'create' | 'edit'
  initial?: ServiceInitial
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<ServiceInitial>(
    initial ?? {
      id: '',
      categoryId: categories[0]?.id ?? 1,
      titleEn: '',
      titleNe: '',
      descriptionEn: '',
      descriptionNe: '',
      status: 'published',
      departmentEn: '',
      departmentNe: '',
      officialUrl: '',
      verificationStatus: 'needs_verification',
      requiredDocsEn: '[]',
      requiredDocsNe: '[]',
      eligibilityEn: '',
      eligibilityNe: '',
      feesEn: '',
      feesNe: '',
      processStepsEn: '[]',
      processStepsNe: '[]',
      processingTimeEn: '',
      processingTimeNe: '',
      lastVerifiedAt: '',
    },
  )

  function set<K extends keyof ServiceInitial>(key: K, value: ServiceInitial[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const url = mode === 'create' ? '/api/admin/services' : `/api/admin/services/${form.id}`
      const method = mode === 'create' ? 'POST' : 'PUT'
      const body: Record<string, unknown> = { ...form }
      if (mode === 'create') body.id = form.id
      if (form.lastVerifiedAt) body.lastVerifiedAt = form.lastVerifiedAt
      else body.lastVerifiedAt = null
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || 'Save failed')
      }
      toast({ title: mode === 'create' ? 'Service created' : 'Service updated' })
      router.push('/admin/services')
      router.refresh()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (mode !== 'edit') return
    if (!confirm('Delete this service? This cannot be undone.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/services/${form.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast({ title: 'Service deleted' })
      router.push('/admin/services')
      router.refresh()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setDeleting(false)
    }
  }

  const statusOptions = ['published', 'pilot', 'planned', 'archived']
  const verificationOptions = ['verified', 'needs_verification', 'rejected']

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Identity */}
      <Card>
        <CardHeader><CardTitle className="text-base">Identity</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {mode === 'create' && (
            <div className="space-y-1.5">
              <Label htmlFor="id">Service slug (id)</Label>
              <Input id="id" value={form.id} onChange={(e) => set('id', e.target.value)} placeholder="passport" required className="h-11" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="categoryId">Category</Label>
            <select
              id="categoryId"
              value={form.categoryId}
              onChange={(e) => set('categoryId', Number(e.target.value))}
              className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.nameEn} ({c.slug})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select id="status" value={form.status} onChange={(e) => set('status', e.target.value)} className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm">
              {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="verificationStatus">Verification status</Label>
            <select id="verificationStatus" value={form.verificationStatus} onChange={(e) => set('verificationStatus', e.target.value)} className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm">
              {verificationOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastVerifiedAt">Last verified date</Label>
            <Input id="lastVerifiedAt" type="date" value={form.lastVerifiedAt} onChange={(e) => set('lastVerifiedAt', e.target.value)} className="h-11" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="officialUrl">Official URL</Label>
            <Input id="officialUrl" value={form.officialUrl} onChange={(e) => set('officialUrl', e.target.value)} placeholder="https://…" className="h-11" />
          </div>
        </CardContent>
      </Card>

      {/* Bilingual title + description */}
      <Card>
        <CardHeader><CardTitle className="text-base">Title & description (EN / NE)</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="titleEn">Title (English)</Label>
            <Input id="titleEn" value={form.titleEn} onChange={(e) => set('titleEn', e.target.value)} required className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="titleNe">Title (Nepali)</Label>
            <Input id="titleNe" value={form.titleNe} onChange={(e) => set('titleNe', e.target.value)} className="h-11" lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="descriptionEn">Description (English)</Label>
            <Textarea id="descriptionEn" value={form.descriptionEn} onChange={(e) => set('descriptionEn', e.target.value)} rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="descriptionNe">Description (Nepali)</Label>
            <Textarea id="descriptionNe" value={form.descriptionNe} onChange={(e) => set('descriptionNe', e.target.value)} rows={3} lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="departmentEn">Department (English)</Label>
            <Input id="departmentEn" value={form.departmentEn} onChange={(e) => set('departmentEn', e.target.value)} className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="departmentNe">Department (Nepali)</Label>
            <Input id="departmentNe" value={form.departmentNe} onChange={(e) => set('departmentNe', e.target.value)} className="h-11" lang="ne" />
          </div>
        </CardContent>
      </Card>

      {/* Knowledge base */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Knowledge base</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="requiredDocsEn">Required docs (English, JSON array)</Label>
            <Textarea id="requiredDocsEn" value={form.requiredDocsEn} onChange={(e) => set('requiredDocsEn', e.target.value)} rows={4} className="font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="requiredDocsNe">Required docs (Nepali, JSON array)</Label>
            <Textarea id="requiredDocsNe" value={form.requiredDocsNe} onChange={(e) => set('requiredDocsNe', e.target.value)} rows={4} className="font-mono text-xs" lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eligibilityEn">Eligibility (English)</Label>
            <Textarea id="eligibilityEn" value={form.eligibilityEn} onChange={(e) => set('eligibilityEn', e.target.value)} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eligibilityNe">Eligibility (Nepali)</Label>
            <Textarea id="eligibilityNe" value={form.eligibilityNe} onChange={(e) => set('eligibilityNe', e.target.value)} rows={2} lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feesEn">Fees (English)</Label>
            <Textarea id="feesEn" value={form.feesEn} onChange={(e) => set('feesEn', e.target.value)} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feesNe">Fees (Nepali)</Label>
            <Textarea id="feesNe" value={form.feesNe} onChange={(e) => set('feesNe', e.target.value)} rows={2} lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="processStepsEn">Process steps (English, JSON array)</Label>
            <Textarea id="processStepsEn" value={form.processStepsEn} onChange={(e) => set('processStepsEn', e.target.value)} rows={4} className="font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="processStepsNe">Process steps (Nepali, JSON array)</Label>
            <Textarea id="processStepsNe" value={form.processStepsNe} onChange={(e) => set('processStepsNe', e.target.value)} rows={4} className="font-mono text-xs" lang="ne" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="processingTimeEn">Processing time (English)</Label>
            <Input id="processingTimeEn" value={form.processingTimeEn} onChange={(e) => set('processingTimeEn', e.target.value)} className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="processingTimeNe">Processing time (Nepali)</Label>
            <Input id="processingTimeNe" value={form.processingTimeNe} onChange={(e) => set('processingTimeNe', e.target.value)} className="h-11" lang="ne" />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving} className="min-h-[44px]">
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          <Save className="mr-2 h-4 w-4" aria-hidden="true" />
          {mode === 'create' ? 'Create service' : 'Save changes'}
        </Button>
        {mode === 'edit' && (
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting} className="min-h-[44px]">
            {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        )}
      </div>
    </form>
  )
}
