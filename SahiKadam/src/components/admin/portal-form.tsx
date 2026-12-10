'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save, Trash2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

interface ServiceOption { id: string; titleEn: string }

interface PortalInitial {
  id: number
  hostname: string
  officialUrl: string
  ownershipSource: string
  verificationStatus: string
  serviceId: string
  verifiedBy: string
}

export function PortalForm({
  services,
  mode,
  initial,
}: {
  services: ServiceOption[]
  mode: 'create' | 'edit'
  initial?: PortalInitial
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<PortalInitial>(
    initial ?? {
      id: 0,
      hostname: '',
      officialUrl: '',
      ownershipSource: '',
      verificationStatus: 'needs_verification',
      serviceId: '',
      verifiedBy: '',
    },
  )

  function set<K extends keyof PortalInitial>(key: K, value: PortalInitial[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const url = mode === 'create' ? '/api/admin/portals' : `/api/admin/portals/${form.id}`
      const method = mode === 'create' ? 'POST' : 'PUT'
      const body: Record<string, unknown> = {
        hostname: form.hostname,
        officialUrl: form.officialUrl,
        ownershipSource: form.ownershipSource || null,
        verificationStatus: form.verificationStatus,
        serviceId: form.serviceId || null,
      }
      if (mode === 'edit' && form.verifiedBy) body.verifiedBy = form.verifiedBy
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || 'Save failed')
      }
      toast({ title: mode === 'create' ? 'Portal created' : 'Portal updated' })
      router.push('/admin/portals')
      router.refresh()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  async function handleMarkVerified() {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/portals/${form.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationStatus: 'verified', verifiedBy: form.verifiedBy || 'admin' }),
      })
      if (!res.ok) throw new Error('Failed')
      toast({ title: 'Portal marked verified' })
      router.refresh()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (mode !== 'edit') return
    if (!confirm('Delete this portal?')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/portals/${form.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast({ title: 'Portal deleted' })
      router.push('/admin/portals')
      router.refresh()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Portal details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="hostname">Hostname</Label>
            <Input id="hostname" value={form.hostname} onChange={(e) => set('hostname', e.target.value)} placeholder="example.gov.np" required className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="officialUrl">Official URL</Label>
            <Input id="officialUrl" value={form.officialUrl} onChange={(e) => set('officialUrl', e.target.value)} placeholder="https://…" className="h-11" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="ownershipSource">Ownership source</Label>
            <Input id="ownershipSource" value={form.ownershipSource} onChange={(e) => set('ownershipSource', e.target.value)} placeholder="Government of Nepal — Department of…" className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="serviceId">Linked service</Label>
            <select id="serviceId" value={form.serviceId} onChange={(e) => set('serviceId', e.target.value)} className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm">
              <option value="">— none —</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.titleEn}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="verificationStatus">Verification status</Label>
            <select id="verificationStatus" value={form.verificationStatus} onChange={(e) => set('verificationStatus', e.target.value)} className="h-11 w-full rounded-lg border border-brand-line bg-background px-3 text-sm">
              <option value="needs_verification">needs_verification</option>
              <option value="verified">verified</option>
              <option value="rejected">rejected</option>
            </select>
          </div>
          {mode === 'edit' && (
            <div className="space-y-1.5">
              <Label htmlFor="verifiedBy">Verified by (email)</Label>
              <Input id="verifiedBy" value={form.verifiedBy} onChange={(e) => set('verifiedBy', e.target.value)} placeholder="admin@sahikadam.np" className="h-11" />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving} className="min-h-[44px]">
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          <Save className="mr-2 h-4 w-4" aria-hidden="true" />
          {mode === 'create' ? 'Create portal' : 'Save changes'}
        </Button>
        {mode === 'edit' && (
          <>
            <Button type="button" variant="outline" onClick={handleMarkVerified} disabled={saving} className="min-h-[44px]">
              <ShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              Mark verified
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting} className="min-h-[44px]">
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </>
        )}
      </div>
    </form>
  )
}
