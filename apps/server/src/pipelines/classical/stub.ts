import type { Pipeline } from '../types.js'
import type { PipelineResult } from '@rgrd/shared'

export const classicalStub: Pipeline = {
  async retrieve(queryId: string, _text: string): Promise<PipelineResult> {
    return {
      queryId,
      pipeline: 'classical',
      answer: { kind: 'absent', reason: 'no_llm_configured' },
      retrievedContext: {
        pipeline: 'classical',
        chunks: [
          {
            id: 'chunk-001',
            docId: 'doc-001',
            docPath: 'corpus/sample/intro.md',
            score: 0.92,
            text: 'Retrieval-Augmented Generation (RAG) combines a retrieval step with a generative model to produce grounded answers from a corpus of documents.',
          },
          {
            id: 'chunk-002',
            docId: 'doc-002',
            docPath: 'corpus/sample/vectors.md',
            score: 0.87,
            text: 'Vector embeddings encode semantic meaning as dense numerical arrays, enabling similarity search via cosine distance.',
          },
        ],
      },
      error: null,
      timings: { retrievalMs: 42, answerMs: null },
      model: { embedding: 'Xenova/all-MiniLM-L6-v2', llm: null, extractionStrategy: null },
    }
  },
}
