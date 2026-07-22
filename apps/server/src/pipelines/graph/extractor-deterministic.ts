import nlp from 'compromise'
import type { RetrievedContextGraph } from '@rgrd/shared'

export interface ExtractedGraph {
  nodes: RetrievedContextGraph['nodes']
  edges: RetrievedContextGraph['edges']
  mentions: RetrievedContextGraph['mentions']
}

interface DocChunk {
  chunkId: string
  docId: string
  text: string
}

function normalizeLabel(label: string): string {
  return label.toLowerCase().trim().replace(/\s+/g, ' ')
}

function slugify(label: string): string {
  return label.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function extractNounPhrases(text: string): string[] {
  const doc = nlp(text)
  const phrases: string[] = (doc.nouns().out('array') as string[])
    .map((p: string) => normalizeLabel(p))
    .filter((p: string) => p.length > 2 && p.split(' ').length <= 4)
  return [...new Set(phrases)]
}

export function buildGraph(chunks: DocChunk[]): ExtractedGraph {
  const nodeMap = new Map<string, { id: string; label: string; kind: 'entity' }>()
  const edgeMap = new Map<string, { id: string; source: string; target: string; label: string; weight: number }>()
  const mentions: RetrievedContextGraph['mentions'] = []

  for (const chunk of chunks) {
    const phrases = extractNounPhrases(chunk.text)

    for (const phrase of phrases) {
      const id = `node-${slugify(phrase)}`
      if (!nodeMap.has(id)) {
        nodeMap.set(id, { id, label: phrase, kind: 'entity' })
      }
      mentions.push({
        nodeId: id,
        docId: chunk.docId,
        chunkId: chunk.chunkId,
        snippet: chunk.text.slice(0, 120).replace(/\n/g, ' '),
      })
    }

    for (let i = 0; i < phrases.length; i++) {
      for (let j = i + 1; j < phrases.length && j <= i + 3; j++) {
        const srcId = `node-${slugify(phrases[i])}`
        const tgtId = `node-${slugify(phrases[j])}`
        if (srcId === tgtId) continue
        const edgeKey = [srcId, tgtId].sort().join('--')
        const existing = edgeMap.get(edgeKey)
        if (existing) {
          existing.weight = Math.min(existing.weight + 0.1, 1.0)
        } else {
          edgeMap.set(edgeKey, {
            id: `edge-${edgeKey}`,
            source: srcId,
            target: tgtId,
            label: 'co-occurs',
            weight: 0.1,
          })
        }
      }
    }
  }

  return {
    nodes: [...nodeMap.values()],
    edges: [...edgeMap.values()],
    mentions,
  }
}
