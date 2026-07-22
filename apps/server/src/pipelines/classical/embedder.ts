const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'
const EMBEDDING_DIM = 384

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let embedderPipeline: any = null

async function getEmbedder() {
  if (!embedderPipeline) {
    const { pipeline } = await import('@xenova/transformers')
    embedderPipeline = await pipeline('feature-extraction', MODEL_ID, { quantized: true })
  }
  return embedderPipeline
}

export async function embed(texts: string[]): Promise<number[][]> {
  const embedder = await getEmbedder()
  const results: number[][] = []

  for (const text of texts) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const output = await embedder(text, { pooling: 'mean', normalize: true })
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    results.push(Array.from(output.data as Float32Array) as number[])
  }

  return results
}

export const embeddingModelId = MODEL_ID
export const embeddingDim = EMBEDDING_DIM
