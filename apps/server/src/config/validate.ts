import { config } from './env.js'
import { logError } from '../logging/logger.js'

export function validateConfig(): void {
  if (config.ollamaBaseUrl !== null) {
    try {
      const url = new URL(config.ollamaBaseUrl)
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        logError(`OLLAMA_BASE_URL must use http or https (got ${url.protocol})`)
        process.exit(1)
      }
    } catch {
      logError(`OLLAMA_BASE_URL is not a valid URL: ${config.ollamaBaseUrl}`)
      process.exit(1)
    }
  }

  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    logError(`PORT must be a valid port number (got ${process.env.PORT})`)
    process.exit(1)
  }
}
