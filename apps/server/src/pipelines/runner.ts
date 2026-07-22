import type { Pipeline } from './types.js'
import type { PipelineResult } from '@rgrd/shared'

export interface BothPipelinesResult {
  classical: PipelineResult
  graph: PipelineResult
}

export async function runBothPipelines(
  queryId: string,
  text: string,
  classical: Pipeline,
  graph: Pipeline,
): Promise<BothPipelinesResult> {
  const [classicalResult, graphResult] = await Promise.allSettled([
    classical.retrieve(queryId, text),
    graph.retrieve(queryId, text),
  ])

  const classicalFinal: PipelineResult =
    classicalResult.status === 'fulfilled'
      ? classicalResult.value
      : {
          queryId,
          pipeline: 'classical',
          answer: { kind: 'absent', reason: 'error' },
          retrievedContext: { pipeline: 'classical', chunks: [] },
          error: { message: classicalResult.reason instanceof Error ? classicalResult.reason.message : String(classicalResult.reason) },
          timings: { retrievalMs: 0, answerMs: null },
          model: { embedding: null, llm: null, extractionStrategy: null },
        }

  const graphFinal: PipelineResult =
    graphResult.status === 'fulfilled'
      ? graphResult.value
      : {
          queryId,
          pipeline: 'graph',
          answer: { kind: 'absent', reason: 'error' },
          retrievedContext: { pipeline: 'graph', nodes: [], edges: [], mentions: [], subgraphMermaid: '' },
          error: { message: graphResult.reason instanceof Error ? graphResult.reason.message : String(graphResult.reason) },
          timings: { retrievalMs: 0, answerMs: null },
          model: { embedding: null, llm: null, extractionStrategy: null },
        }

  return { classical: classicalFinal, graph: graphFinal }
}
