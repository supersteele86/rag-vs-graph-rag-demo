import type { FastifyInstance } from 'fastify'
import { v4 as uuidv4 } from 'uuid'
import { runBothPipelines } from '../../pipelines/runner.js'
import { logQueryResult } from '../../logging/logger.js'
import type { Pipeline } from '../../pipelines/types.js'

export function createQueryRoute(classical: Pipeline, graph: Pipeline) {
  return async function queryRoute(fastify: FastifyInstance) {
    fastify.post('/query', async (request, reply) => {
      const body = request.body as { text?: unknown }
      const rawText = typeof body?.text === 'string' ? body.text.trim() : ''

      if (!rawText || rawText.length > 2000) {
        return reply.status(400).send({
          error: 'query_text_required',
          message: 'Query text must be 1–2000 chars after trimming.',
        })
      }

      const queryId = uuidv4()
      const submittedAt = new Date().toISOString()

      const { classical: classicalResult, graph: graphResult } = await runBothPipelines(
        queryId,
        rawText,
        classical,
        graph,
      )

      logQueryResult(classicalResult)
      logQueryResult(graphResult)

      return reply.send({
        queryId,
        submittedAt,
        results: {
          classical: classicalResult,
          graph: graphResult,
        },
      })
    })
  }
}
