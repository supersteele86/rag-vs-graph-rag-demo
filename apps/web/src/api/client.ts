import { QueryResponseSchema, SampleQueriesResponseSchema, CorpusStatusSchema } from '@rgrd/shared'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:5174'

export async function postQuery(text: string) {
  const res = await fetch(`${BASE_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { message?: string }).message ?? `HTTP ${res.status}`)
  }
  const data = await res.json()
  return QueryResponseSchema.parse(data)
}

export async function getSampleQueries() {
  const res = await fetch(`${BASE_URL}/sample-queries`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return SampleQueriesResponseSchema.parse(data)
}

export async function getCorpusStatus() {
  const res = await fetch(`${BASE_URL}/corpus-status`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return CorpusStatusSchema.parse(data)
}
