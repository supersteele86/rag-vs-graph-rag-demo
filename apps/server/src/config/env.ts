import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { REPO_ROOT } from '../storage/paths.js'

function loadDotEnv(): void {
  const envPath = join(REPO_ROOT, '.env')
  if (!existsSync(envPath)) return
  const lines = readFileSync(envPath, 'utf-8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const value = trimmed.slice(eqIdx + 1).trim()
    if (key && !(key in process.env)) {
      process.env[key] = value
    }
  }
}

loadDotEnv()

export const config = {
  port: Number(process.env.PORT ?? 5174),

  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? null,
  ollamaEmbedModel: process.env.OLLAMA_EMBED_MODEL ?? 'nomic-embed-text',
  ollamaLlmModel: process.env.OLLAMA_LLM_MODEL ?? 'llama3.1:8b',

  get ollamaEnabled(): boolean {
    return this.ollamaBaseUrl !== null
  },
} as const
