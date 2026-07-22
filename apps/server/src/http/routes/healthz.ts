import type { FastifyInstance } from 'fastify'

export async function healthzRoute(fastify: FastifyInstance) {
  fastify.get('/healthz', async (_request, reply) => {
    return reply.send({ status: 'ok' })
  })
}
