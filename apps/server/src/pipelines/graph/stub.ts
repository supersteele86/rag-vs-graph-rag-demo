import type { Pipeline } from '../types.js'
import type { PipelineResult } from '@rgrd/shared'

export const graphStub: Pipeline = {
  async retrieve(queryId: string, _text: string): Promise<PipelineResult> {
    return {
      queryId,
      pipeline: 'graph',
      answer: { kind: 'absent', reason: 'no_llm_configured' },
      retrievedContext: {
        pipeline: 'graph',
        nodes: [
          { id: 'node-rag', label: 'Retrieval-Augmented Generation', kind: 'entity' },
          { id: 'node-graph-rag', label: 'Graph RAG', kind: 'entity' },
          { id: 'node-knowledge-graph', label: 'Knowledge Graph', kind: 'entity' },
        ],
        edges: [
          { id: 'edge-001', source: 'node-rag', target: 'node-graph-rag', label: 'extends', weight: 0.8 },
          { id: 'edge-002', source: 'node-graph-rag', target: 'node-knowledge-graph', label: 'uses', weight: 0.9 },
        ],
        mentions: [
          {
            nodeId: 'node-rag',
            docId: 'doc-001',
            chunkId: 'chunk-001',
            snippet: 'RAG combines retrieval with generation',
          },
          {
            nodeId: 'node-knowledge-graph',
            docId: 'doc-003',
            chunkId: 'chunk-003',
            snippet: 'Knowledge graphs represent entities as nodes and relations as edges',
          },
        ],
        subgraphMermaid: 'graph TD\n  A["Retrieval-Augmented Generation"] -->|extends| B["Graph RAG"]\n  B -->|uses| C["Knowledge Graph"]',
      },
      error: null,
      timings: { retrievalMs: 38, answerMs: null },
      model: { embedding: null, llm: null, extractionStrategy: 'deterministic_np_cooccurrence' },
    }
  },
}
