import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SampleQuery } from '@rgrd/shared'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const sampleQueries: SampleQuery[] = JSON.parse(
  readFileSync(join(__dirname, '../src/data/sample-queries.json'), 'utf-8'),
)

describe('Canonical-query non-empty retrieval', () => {
  let classicalRetriever: import('../src/pipelines/classical/retriever.js').ClassicalRetriever
  let graphRetriever: import('../src/pipelines/graph/retriever.js').GraphRetriever

  beforeAll(async () => {
    const { ClassicalRetriever } = await import('../src/pipelines/classical/retriever.js')
    const { GraphRetriever } = await import('../src/pipelines/graph/retriever.js')
    classicalRetriever = new ClassicalRetriever()
    graphRetriever = new GraphRetriever()
  })

  it('returns ≥1 chunk from classical pipeline for every sample query', async () => {
    for (const q of sampleQueries) {
      const result = await classicalRetriever.retrieve(q.id, q.text)
      expect(result.retrievedContext.pipeline).toBe('classical')
      if (result.retrievedContext.pipeline === 'classical') {
        expect(result.retrievedContext.chunks.length).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('returns ≥1 node from graph pipeline for every sample query', async () => {
    for (const q of sampleQueries) {
      const result = await graphRetriever.retrieve(q.id, q.text)
      expect(result.retrievedContext.pipeline).toBe('graph')
      if (result.retrievedContext.pipeline === 'graph') {
        expect(result.retrievedContext.nodes.length).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('SC-009: at least one query produces distinguishable evidence across pipelines', async () => {
    let foundDistinct = false

    for (const q of sampleQueries) {
      const [classicalResult, graphResult] = await Promise.all([
        classicalRetriever.retrieve(q.id, q.text),
        graphRetriever.retrieve(q.id, q.text),
      ])

      if (
        classicalResult.retrievedContext.pipeline === 'classical' &&
        graphResult.retrievedContext.pipeline === 'graph'
      ) {
        const chunks = classicalResult.retrievedContext.chunks as Array<{ id: string }>
        const nodes = graphResult.retrievedContext.nodes as Array<{ id: string }>
        const edges = graphResult.retrievedContext.edges as Array<{ id: string }>
        const classicalIds = new Set(chunks.map((c) => c.id))
        const graphIds = new Set([
          ...nodes.map((n) => n.id),
          ...edges.map((e) => e.id),
        ])
        const classicalArr = [...classicalIds].sort().join(',')
        const graphArr = [...graphIds].sort().join(',')

        if (classicalArr !== graphArr) {
          foundDistinct = true
          break
        }
      }
    }

    expect(foundDistinct).toBe(true)
  })
})
