'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { ServiceFile, type ServiceFileData } from '@/components/kit/service-file'
import { C } from '@/lib/copy'
import { removeAllFiles, removeFile, useFiles } from '@/lib/journey'

export function MyFiles({ services }: { services: ServiceFileData[] }) {
  const { lang, pick } = useLanguage()
  const files = useFiles()
  const [confirming, setConfirming] = useState(false)
  const list = Object.values(files).sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-[2rem] font-extrabold text-ink">{pick(C.filesTitle)}</h1>
      <p className="mt-2 text-slate">{pick(C.filesSub)}</p>

      {list.length === 0 ? (
        <div className="mt-10 max-w-md">
          <p className="text-[1.05rem] text-text">{pick(C.filesEmpty)}</p>
          <Link href="/services" className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-ink px-5 font-bold text-white hover:bg-ink-deep">
            {pick(C.filesBrowse)}
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((j) => {
              // A service that was unpublished still shows from the saved snapshot.
              const s: ServiceFileData = services.find((x) => x.id === j.serviceId) ?? {
                id: j.serviceId,
                titleEn: j.titleEn,
                titleNe: j.titleNe,
                categoryEn: j.categoryEn,
                categoryNe: j.categoryNe,
                departmentEn: '',
                departmentNe: '',
              }
              return (
                <li key={j.serviceId} className="flex flex-col">
                  <ServiceFile s={s} journey={j} />
                  <button
                    type="button"
                    onClick={() => removeFile(j.serviceId)}
                    className="mt-1 self-end px-1 py-1 text-[0.88rem] font-semibold text-slate underline-offset-4 hover:underline"
                    aria-label={`${pick(C.filesRemove)}: ${lang === 'en' ? s.titleEn : s.titleNe}`}
                  >
                    {pick(C.filesRemove)}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="mt-12 border-t border-rule pt-6">
            {confirming ? (
              <div className="flex flex-wrap items-center gap-3" role="alertdialog" aria-label={pick(C.filesConfirm)}>
                <span className="font-semibold text-text">{pick(C.filesConfirm)}</span>
                <button
                  type="button"
                  onClick={() => {
                    removeAllFiles()
                    setConfirming(false)
                  }}
                  className="min-h-11 rounded-lg bg-stamp px-4 font-bold text-white"
                >
                  {pick(C.confirmYes)}
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="min-h-11 px-3 font-semibold text-link underline underline-offset-4">
                  {pick(C.cancel)}
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="font-semibold text-stamp underline underline-offset-4">
                {pick(C.filesRemoveAll)}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
