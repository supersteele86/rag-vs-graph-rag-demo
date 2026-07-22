import { z } from 'zod'

export const CorpusStatusSchema = z.object({
  ingested: z.boolean(),
  classical: z
    .object({
      documentCount: z.number(),
      chunkCount: z.number(),
      embeddingModel: z.string(),
      embeddingDim: z.number(),
      buildCompletedAt: z.string(),
    })
    .nullable(),
  graph: z
    .object({
      nodeCount: z.number(),
      edgeCount: z.number(),
      extractionStrategy: z.enum(['deterministic_np_cooccurrence', 'llm_based']),
      extractionModel: z.string().nullable(),
      buildCompletedAt: z.string(),
    })
    .nullable(),
  llmConfigured: z.boolean(),
})

export type CorpusStatus = z.infer<typeof CorpusStatusSchema>
