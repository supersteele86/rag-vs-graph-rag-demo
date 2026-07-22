import { buildServer } from './http/server.js'
import { logInfo, logError } from './logging/logger.js'
import { ClassicalRetriever } from './pipelines/classical/retriever.js'
import { GraphRetriever } from './pipelines/graph/retriever.js'
import { config } from './config/env.js'
import { validateConfig } from './config/validate.js'

validateConfig()

async function main() {
  const server = buildServer(new ClassicalRetriever(), new GraphRetriever())

  try {
    await server.listen({ port: config.port, host: '0.0.0.0' })
    logInfo(`HTTP server listening on port ${config.port}`)
  } catch (err) {
    logError('Failed to start server', err)
    process.exit(1)
  }
}

main()
