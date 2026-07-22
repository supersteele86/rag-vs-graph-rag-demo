import { z } from 'zod'

export const QuerySchema = z.object({
  id: z.string().uuid(),
  text: z.string().min(1).max(2000),
  submittedAt: z.string().datetime(),
})

export const QueryRequestSchema = z.object({
  text: z.string(),
})

export type Query = z.infer<typeof QuerySchema>
export type QueryRequest = z.infer<typeof QueryRequestSchema>
