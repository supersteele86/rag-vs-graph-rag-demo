import { existsSync, readFileSync } from 'node:fs'
import { CLASSICAL_VECTORS_PATH, CLASSICAL_MANIFEST_PATH } from '../../storage/paths.js'
import { loadFromJsonl, topK } from './vector-store.js'
import { embed, embeddingModelId } from './embedder.js'
import type { Pipeline } from '../types.js'
import type { PipelineResult } from '@rgrd/shared'

interface ClassicalManifest {
  embeddingModel: string
  extractionStrategy?: null
}

export class ClassicalRetriever implements Pipeline {
  private records: Awaited<ReturnType<typeof loadFromJsonl>> | null = null
  private manifest: ClassicalManifest | null = null
  private loading: Promise<void> | null = null

  private async load(): Promise<void> {
    if (!existsSync(CLASSICAL_VECTORS_PATH) || !existsSync(CLASSICAL_MANIFEST_PATH)) {
      return
    }
    this.manifest = JSON.parse(readFileSync(CLASSICAL_MANIFEST_PATH, 'utf-8')) as ClassicalManifest
    this.records = await loadFromJsonl(CLASSICAL_VECTORS_PATH)
  }

  private async ensureLoaded(): Promise<void> {
    if (this.records !== null || this.loading) {
      await this.loading
      return
    }
    this.loading = this.load()
    await this.loading
  }

  async retrieve(queryId: string, text: string): Promise<PipelineResult> {
    const start = Date.now()
    await this.ensureLoaded()

    if (!this.records || this.records.length === 0) {
      return {
        queryId,
        pipeline: 'classical',
        answer: { kind: 'absent', reason: 'no_corpus_ingested' },
        retrievedContext: { pipeline: 'classical', chunks: [] },
        error: null,
        timings: { retrievalMs: Date.now() - start, answerMs: null },
        model: { embedding: embeddingModelId, llm: null, extractionStrategy: null },
      }
    }

    const [queryVector] = await embed([text])
    const results = topK(this.records, queryVector, 5)

    return {
      queryId,
      pipeline: 'classical',
      answer: { kind: 'absent', reason: 'no_llm_configured' },
      retrievedContext: {
        pipeline: 'classical',
        chunks: results.map((r) => ({
          id: r.id,
          docId: r.docId,
          docPath: r.docPath,
          score: r.score,
          text: r.text,
        })),
      },
      error: null,
      timings: { retrievalMs: Date.now() - start, answerMs: null },
      model: {
        embedding: this.manifest?.embeddingModel ?? embeddingModelId,
        llm: null,
        extractionStrategy: null,
      },
    }
  }
}
