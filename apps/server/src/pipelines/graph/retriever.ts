import { loadGraph } from './graph-store.js'
import type { Pipeline } from '../types.js'
import type { PipelineResult, RetrievedContextGraph } from '@rgrd/shared'

function buildMermaid(
  nodes: RetrievedContextGraph['nodes'],
  edges: RetrievedContextGraph['edges'],
): string {
  if (nodes.length === 0) return ''
  const nodeSet = new Set(nodes.map((n) => n.id))
  const relevantEdges = edges.filter((e) => nodeSet.has(e.source) && nodeSet.has(e.target))
  const lines = ['graph TD']
  for (const node of nodes) {
    lines.push(`  ${node.id}["${node.label}"]`)
  }
  for (const edge of relevantEdges) {
    lines.push(`  ${edge.source} -->|${edge.label}| ${edge.target}`)
  }
  return lines.join('\n')
}

export class GraphRetriever implements Pipeline {
  async retrieve(queryId: string, text: string): Promise<PipelineResult> {
    const start = Date.now()
    const { graph, manifest } = loadGraph()

    if (!graph) {
      return {
        queryId,
        pipeline: 'graph',
        answer: { kind: 'absent', reason: 'no_corpus_ingested' },
        retrievedContext: { pipeline: 'graph', nodes: [], edges: [], mentions: [], subgraphMermaid: '' },
        error: null,
        timings: { retrievalMs: Date.now() - start, answerMs: null },
        model: { embedding: null, llm: null, extractionStrategy: 'deterministic_np_cooccurrence' },
      }
    }

    const queryTokens = text.toLowerCase().split(/\s+/).filter((t) => t.length > 2)

    const matchedNodes = graph.nodes.filter((node) =>
      queryTokens.some((token) => node.label.toLowerCase().includes(token)),
    )

    const matchedNodeIds = new Set(matchedNodes.map((n) => n.id))
    const expandedEdges = graph.edges.filter(
      (e) => matchedNodeIds.has(e.source) || matchedNodeIds.has(e.target),
    )
    const neighborIds = new Set<string>()
    for (const edge of expandedEdges) {
      neighborIds.add(edge.source)
      neighborIds.add(edge.target)
    }
    const expandedNodes = graph.nodes.filter(
      (n) => matchedNodeIds.has(n.id) || neighborIds.has(n.id),
    ).slice(0, 20)

    const expandedNodeIds = new Set(expandedNodes.map((n) => n.id))
    const filteredEdges = expandedEdges
      .filter((e) => expandedNodeIds.has(e.source) && expandedNodeIds.has(e.target))
      .slice(0, 30)

    const filteredMentions = graph.mentions
      .filter((m) => expandedNodeIds.has(m.nodeId))
      .slice(0, 20)

    const subgraphMermaid = buildMermaid(expandedNodes, filteredEdges)

    return {
      queryId,
      pipeline: 'graph',
      answer: { kind: 'absent', reason: 'no_llm_configured' },
      retrievedContext: {
        pipeline: 'graph',
        nodes: expandedNodes,
        edges: filteredEdges,
        mentions: filteredMentions,
        subgraphMermaid,
      },
      error: null,
      timings: { retrievalMs: Date.now() - start, answerMs: null },
      model: {
        embedding: null,
        llm: null,
        extractionStrategy: manifest?.extractionStrategy ?? 'deterministic_np_cooccurrence',
      },
    }
  }
}
