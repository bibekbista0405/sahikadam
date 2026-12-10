'use client'

import { useCallback, useSyncExternalStore } from 'react'

// Per-service preparation progress, stored only in this browser. Holds which
// documents are ticked and whether the person applied; never field values.
export interface Journey {
  serviceId: string
  titleEn: string
  titleNe: string
  categoryEn: string
  categoryNe: string
  docs: Record<string, boolean>
  docTotal: number
  applied: boolean
  startedAt: number
  updatedAt: number
}

type Store = Record<string, Journey>

const KEY = 'sahikadam-files-v1'
const MAX_FILES = 50
const listeners = new Set<() => void>()
const EMPTY: Store = {}
let cache: Store | null = null

function isJourney(x: unknown): x is Journey {
  if (!x || typeof x !== 'object') return false
  const j = x as Journey
  return typeof j.serviceId === 'string' && typeof j.titleEn === 'string' &&
    typeof j.docs === 'object' && j.docs !== null && typeof j.updatedAt === 'number'
}

function read(): Store {
  if (cache) return cache
  if (typeof window === 'undefined') return EMPTY
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) || '{}')
    const out: Store = {}
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) if (isJourney(v)) out[k] = v
    }
    cache = out
  } catch {
    cache = {}
  }
  return cache
}

function write(next: Store) {
  const ids = Object.keys(next)
  if (ids.length > MAX_FILES) {
    ids.sort((a, b) => next[a].updatedAt - next[b].updatedAt)
    for (const id of ids.slice(0, ids.length - MAX_FILES)) delete next[id]
  }
  cache = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private mode or full storage: progress lasts for this page view only.
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export function useFiles(): Store {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export interface ServiceMeta {
  id: string
  titleEn: string
  titleNe: string
  categoryEn: string
  categoryNe: string
}

export function readyCount(j: Journey, docNames?: string[]): number {
  const names = docNames ?? Object.keys(j.docs)
  return names.filter((n) => j.docs[n]).length
}

export function useJourney(meta: ServiceMeta, docNames: string[]) {
  const files = useFiles()
  const journey = files[meta.id] ?? null

  const update = useCallback(
    (fn: (j: Journey) => Journey) => {
      const store = { ...read() }
      const now = Date.now()
      const base: Journey = store[meta.id] ?? {
        serviceId: meta.id,
        titleEn: meta.titleEn,
        titleNe: meta.titleNe,
        categoryEn: meta.categoryEn,
        categoryNe: meta.categoryNe,
        docs: {},
        docTotal: docNames.length,
        applied: false,
        startedAt: now,
        updatedAt: now,
      }
      store[meta.id] = {
        ...fn({ ...base, docs: { ...base.docs } }),
        titleEn: meta.titleEn,
        titleNe: meta.titleNe,
        docTotal: docNames.length,
        updatedAt: now,
      }
      write(store)
    },
    [meta.id, meta.titleEn, meta.titleNe, meta.categoryEn, meta.categoryNe, docNames.length],
  )

  return {
    journey,
    ready: journey ? readyCount(journey, docNames) : 0,
    toggleDoc: (name: string) => update((j) => ({ ...j, docs: { ...j.docs, [name]: !j.docs[name] } })),
    clearDocs: () => update((j) => ({ ...j, docs: {} })),
    setApplied: (applied: boolean) => update((j) => ({ ...j, applied })),
  }
}

export function removeFile(id: string) {
  const store = { ...read() }
  delete store[id]
  write(store)
}

export function removeAllFiles() {
  write({})
}
