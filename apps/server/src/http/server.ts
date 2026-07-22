import Fastify from 'fastify'
import cors from '@fastify/cors'
import { healthzRoute } from './routes/healthz.js'
import { sampleQueriesRoute } from './routes/sample-queries.js'
import { createQueryRoute } from './routes/query.js'
import { corpusStatusRoute } from './routes/corpus-status.js'
import type { Pipeline } from '../pipelines/types.js'

export function buildServer(classical: Pipeline, graph: Pipeline) {
  const fastify = Fastify({ logger: false })

  fastify.register(cors, {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  })

  fastify.addContentTypeParser('application/json', { parseAs: 'string' }, function (_req, body, done) {
    try {
      done(null, JSON.parse(body as string))
    } catch (err) {
      done(err as Error, undefined)
    }
  })

  fastify.register(healthzRoute)
  fastify.register(sampleQueriesRoute)
  fastify.register(corpusStatusRoute)
  fastify.register(createQueryRoute(classical, graph))

  return fastify
}
