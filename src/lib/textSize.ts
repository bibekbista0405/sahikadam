'use client'

import { useSyncExternalStore } from 'react'

export type TextSize = 'md' | 'lg' | 'xl'
const ORDER: TextSize[] = ['md', 'lg', 'xl']
const KEY = 'sahikadam-text'
const listeners = new Set<() => void>()
let current: TextSize | null = null

function read(): TextSize {
  if (current) return current
  try {
    const v = window.localStorage.getItem(KEY)
    current = v === 'lg' || v === 'xl' ? v : 'md'
  } catch {
    current = 'md'
  }
  apply(current)
  return current
}

function apply(size: TextSize) {
  if (size === 'md') document.documentElement.removeAttribute('data-text')
  else document.documentElement.setAttribute('data-text', size)
}

export function setTextSize(size: TextSize) {
  current = size
  apply(size)
  try {
    window.localStorage.setItem(KEY, size)
  } catch {
    // Storage unavailable: the size lasts for this page view.
  }
  listeners.forEach((l) => l())
}

export function nextTextSize(size: TextSize): TextSize {
  return ORDER[(ORDER.indexOf(size) + 1) % ORDER.length]
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useTextSize(): TextSize {
  return useSyncExternalStore(subscribe, read, () => 'md')
}
