import type { Metadata } from 'next'
import { FormHelper } from '@/components/assistant/form-helper'

export const metadata: Metadata = { title: 'Form helper' }

type Props = { searchParams: Promise<{ service?: string }> }

export default async function AssistantPage({ searchParams }: Props) {
  const { service } = await searchParams
  return <FormHelper initialSample={typeof service === 'string' ? service : undefined} />
}
