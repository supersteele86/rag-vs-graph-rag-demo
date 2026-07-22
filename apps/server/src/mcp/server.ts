import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { ClassicalRetriever } from '../pipelines/classical/retriever.js'
import { GraphRetriever } from '../pipelines/graph/retriever.js'
import { runBothPipelines } from '../pipelines/runner.js'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CorpusStatus } from '@rgrd/shared'
import { CLASSICAL_MANIFEST_PATH, GRAPH_MANIFEST_PATH } from '../storage/paths.js'
import { existsSync } from 'node:fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const sampleQueries = JSON.parse(
  readFileSync(join(__dirname, '../data/sample-queries.json'), 'utf-8'),
)

let classicalRetriever: ClassicalRetriever | null = null
let graphRetriever: GraphRetriever | null = null

function getRetrievers() {
  if (!classicalRetriever) classicalRetriever = new ClassicalRetriever()
  if (!graphRetriever) graphRetriever = new GraphRetriever()
  return { classical: classicalRetriever, graph: graphRetriever }
}

function tryReadManifest(path: string): Record<string, unknown> | null {
  try {
    if (!existsSync(path)) return null
    return JSON.parse(readFileSync(path, 'utf-8')) as Record<string, unknown>
  } catch {
    return null
  }
}

export function buildMcpServer() {
  const server = new McpServer({
    name: 'rag-vs-graph-rag',
    version: '0.0.1',
  })

  server.registerTool(
    'retrieve_classical',
    {
      description: 'Retrieve document chunks using classical RAG (vector similarity search).',
      inputSchema: { query: z.string().describe('The query text to retrieve context for.') },
    },
    async ({ query }: { query: string }) => {
      const { classical } = getRetrievers()
      const result = await classical.retrieve(crypto.randomUUID(), query)
      return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] }
    },
  )

  server.registerTool(
    'retrieve_graph',
    {
      description: 'Retrieve graph entities and relationships using Graph RAG.',
      inputSchema: { query: z.string().describe('The query text to retrieve context for.') },
    },
    async ({ query }: { query: string }) => {
      const { graph } = getRetrievers()
      const result = await graph.retrieve(crypto.randomUUID(), query)
      return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] }
    },
  )

  server.registerTool(
    'compare',
    {
      description: 'Run both Classical RAG and Graph RAG pipelines side-by-side and return both results.',
      inputSchema: { query: z.string().describe('The query text to compare.') },
    },
    async ({ query }: { query: string }) => {
      const { classical, graph } = getRetrievers()
      const queryId = crypto.randomUUID()
      const both = await runBothPipelines(queryId, query, classical, graph)
      return { content: [{ type: 'text' as const, text: JSON.stringify(both, null, 2) }] }
    },
  )

  server.registerTool(
    'list_sample_queries',
    {
      description: 'List the bundled sample queries useful for exploring the demo.',
    },
    async () => {
      return { content: [{ type: 'text' as const, text: JSON.stringify(sampleQueries, null, 2) }] }
    },
  )

  server.registerTool(
    'corpus_status',
    {
      description: 'Return the current corpus ingestion status and index metadata.',
    },
    async () => {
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
              extractionStrategy:
                (graphManifest.extractionStrategy as 'deterministic_np_cooccurrence' | 'llm_based') ??
                'deterministic_np_cooccurrence',
              extractionModel: graphManifest.extractionModel
                ? String(graphManifest.extractionModel)
                : null,
              buildCompletedAt: String(graphManifest.buildCompletedAt ?? ''),
            }
          : null,
        llmConfigured: false,
      }

      return { content: [{ type: 'text' as const, text: JSON.stringify(status, null, 2) }] }
    },
  )

  return server
}
