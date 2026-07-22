import { z } from 'zod'

export const SampleQuerySchema = z.object({
  id: z.string(),
  text: z.string(),
  note: z.string().nullable().optional(),
})

export const SampleQueriesResponseSchema = z.object({
  queries: z.array(SampleQuerySchema),
})

export type SampleQuery = z.infer<typeof SampleQuerySchema>
export type SampleQueriesResponse = z.infer<typeof SampleQueriesResponseSchema>
