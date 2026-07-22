import type { FastifyInstance } from 'fastify'
import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { CLASSICAL_MANIFEST_PATH, GRAPH_MANIFEST_PATH } from '../../storage/paths.js'
import type { CorpusStatus } from '@rgrd/shared'

function tryReadManifest(path: string): Record<string, unknown> | null {
  try {
    if (!existsSync(path)) return null
    return JSON.parse(readFileSync(path, 'utf-8')) as Record<string, unknown>
  } catch {
    return null
  }
}

export async function corpusStatusRoute(fastify: FastifyInstance) {
  fastify.get('/corpus-status', async (_request, reply) => {
    const classicalManifest = tryReadManifest(CLASSICAL_MANIFEST_PATH)
    const graphManifest = tryReadManifest(GRAPH_MANIFEST_PATH)

    const ingested = classicalManifest !== null && graphManifest !== null

    const status: CorpusStatus = {
      ingested,
      classical: classicalManifest
        ? {
            documentCount: Number(classicalManifest.documentCount ?? 0),
            chunkCount: Number(classicalManifest.chunkCount ?? 0),
            embeddingModel: String(classicalManifest.embeddingModel ?? ''),
            embeddingDim: Number(classicalManifest.embeddingDim ?? 0),
            buildCompletedAt: String(classicalManifest.buildCompletedAt ?? ''),
          }
        : null,
      graph: graphManifest
        ? {
            nodeCount: Number(graphManifest.nodeCount ?? 0),
            edgeCount: Number(graphManifest.edgeCount ?? 0),
            extractionStrategy: (graphManifest.extractionStrategy as 'deterministic_np_cooccurrence' | 'llm_based') ?? 'deterministic_np_cooccurrence',
            extractionModel: graphManifest.extractionModel ? String(graphManifest.extractionModel) : null,
            buildCompletedAt: String(graphManifest.buildCompletedAt ?? ''),
          }
        : null,
      llmConfigured: false,
    }

    return reply.send(status)
  })
}
