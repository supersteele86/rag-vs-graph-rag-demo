import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'

export interface VectorRecord {
  id: string
  docId: string
  docPath: string
  chunkIndex: number
  text: string
  vector: number[]
}

export async function loadFromJsonl(path: string): Promise<VectorRecord[]> {
  const records: VectorRecord[] = []
  const rl = createInterface({ input: createReadStream(path), crlfDelay: Infinity })
  for await (const line of rl) {
    if (line.trim()) {
      records.push(JSON.parse(line) as VectorRecord)
    }
  }
  return records
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}

export function topK(records: VectorRecord[], queryVector: number[], k: number): Array<VectorRecord & { score: number }> {
  return records
    .map((r) => ({ ...r, score: cosineSimilarity(queryVector, r.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}
