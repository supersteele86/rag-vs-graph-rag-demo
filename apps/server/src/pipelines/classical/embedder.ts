import { config } from '../../config/env.js'

const LOCAL_MODEL_ID = 'Xenova/all-MiniLM-L6-v2'
const LOCAL_EMBEDDING_DIM = 384

// --- Local (Xenova) path ---

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let localPipeline: any = null

async function getLocalEmbedder() {
  if (!localPipeline) {
    const { pipeline } = await import('@xenova/transformers')
    localPipeline = await pipeline('feature-extraction', LOCAL_MODEL_ID, { quantized: true })
  }
  return localPipeline
}

async function embedLocal(texts: string[]): Promise<number[][]> {
  const embedder = await getLocalEmbedder()
  const results: number[][] = []
  for (const text of texts) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const output = await embedder(text, { pooling: 'mean', normalize: true })
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    results.push(Array.from(output.data as Float32Array) as number[])
  }
  return results
}

// --- Ollama path ---

async function embedOllama(texts: string[], baseUrl: string, model: string): Promise<number[][]> {
  const results: number[][] = []
  for (const text of texts) {
    const res = await fetch(`${baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: text }),
    })
    if (!res.ok) {
      throw new Error(`Ollama embeddings error ${res.status}: ${await res.text()}`)
    }
    const json = (await res.json()) as { embedding: number[] }
    results.push(json.embedding)
  }
  return results
}

// --- Public API ---

export async function embed(texts: string[]): Promise<number[][]> {
  if (config.ollamaEnabled) {
    return embedOllama(texts, config.ollamaBaseUrl!, config.ollamaEmbedModel)
  }
  return embedLocal(texts)
}

export const embeddingModelId = config.ollamaEnabled
  ? config.ollamaEmbedModel
  : LOCAL_MODEL_ID

export const embeddingDim = config.ollamaEnabled
  ? null
  : LOCAL_EMBEDDING_DIM
