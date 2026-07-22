import type { FastifyInstance } from 'fastify'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SampleQueriesResponseSchema } from '@rgrd/shared'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const rawQueries = JSON.parse(
  readFileSync(join(__dirname, '../../data/sample-queries.json'), 'utf-8'),
)
const sampleQueriesResponse = SampleQueriesResponseSchema.parse({ queries: rawQueries })

export async function sampleQueriesRoute(fastify: FastifyInstance) {
  fastify.get('/sample-queries', async (_request, reply) => {
    return reply.send(sampleQueriesResponse)
  })
}
