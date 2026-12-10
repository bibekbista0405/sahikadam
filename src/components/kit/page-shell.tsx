import type { ReactNode } from 'react'

// Shared frame for the simple reading pages (about, privacy, extension).
export function PageShell({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 className="text-[2.1rem] font-extrabold leading-tight text-ink sm:text-[2.6rem]">{title}</h1>
      {lead && <p className="mt-4 text-[1.12rem] text-text">{lead}</p>}
      <div className="mt-10 space-y-10">{children}</div>
    </div>
  )
}

export function PageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[1.4rem] font-bold text-ink">{title}</h2>
      <div className="mt-3 text-[1.03rem] text-text">{children}</div>
    </section>
  )
}
