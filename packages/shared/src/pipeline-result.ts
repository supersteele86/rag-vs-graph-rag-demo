import { z } from 'zod'

export const RetrievedContextClassicalSchema = z.object({
  pipeline: z.literal('classical'),
  chunks: z.array(
    z.object({
      id: z.string(),
      docId: z.string(),
      docPath: z.string(),
      score: z.number(),
      text: z.string(),
    }),
  ),
})

export const RetrievedContextGraphSchema = z.object({
  pipeline: z.literal('graph'),
  nodes: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      kind: z.literal('entity'),
    }),
  ),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      target: z.string(),
      label: z.string(),
      weight: z.number(),
    }),
  ),
  mentions: z.array(
    z.object({
      nodeId: z.string(),
      docId: z.string(),
      chunkId: z.string(),
      snippet: z.string(),
    }),
  ),
  subgraphMermaid: z.string(),
})

export const AnswerSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('generated'), text: z.string() }),
  z.object({
    kind: z.literal('absent'),
    reason: z.enum(['no_llm_configured', 'no_corpus_ingested', 'error']),
  }),
])

export const PipelineResultSchema = z.object({
  queryId: z.string(),
  pipeline: z.enum(['classical', 'graph']),
  answer: AnswerSchema,
  retrievedContext: z.union([RetrievedContextClassicalSchema, RetrievedContextGraphSchema]),
  error: z.object({ message: z.string() }).nullable(),
  timings: z.object({
    retrievalMs: z.number(),
    answerMs: z.number().nullable(),
  }),
  model: z.object({
    embedding: z.string().nullable(),
    llm: z.string().nullable(),
    extractionStrategy: z
      .enum(['deterministic_np_cooccurrence', 'llm_based'])
      .nullable(),
  }),
})

export const QueryResponseSchema = z.object({
  queryId: z.string(),
  submittedAt: z.string(),
  results: z.object({
    classical: PipelineResultSchema,
    graph: PipelineResultSchema,
  }),
})

export type RetrievedContextClassical = z.infer<typeof RetrievedContextClassicalSchema>
export type RetrievedContextGraph = z.infer<typeof RetrievedContextGraphSchema>
export type Answer = z.infer<typeof AnswerSchema>
export type PipelineResult = z.infer<typeof PipelineResultSchema>
export type QueryResponse = z.infer<typeof QueryResponseSchema>
