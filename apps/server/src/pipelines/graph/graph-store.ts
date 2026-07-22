import { existsSync, readFileSync } from 'node:fs'
import { GRAPH_JSON_PATH, GRAPH_MANIFEST_PATH } from '../../storage/paths.js'
import type { RetrievedContextGraph } from '@rgrd/shared'

export interface GraphData {
  nodes: RetrievedContextGraph['nodes']
  edges: RetrievedContextGraph['edges']
  mentions: RetrievedContextGraph['mentions']
}

export interface GraphManifest {
  extractionStrategy: 'deterministic_np_cooccurrence' | 'llm_based'
  extractionModel: string | null
}

let cachedGraph: GraphData | null = null
let cachedManifest: GraphManifest | null = null

export function loadGraph(): { graph: GraphData | null; manifest: GraphManifest | null } {
  if (cachedGraph) return { graph: cachedGraph, manifest: cachedManifest }

  if (!existsSync(GRAPH_JSON_PATH) || !existsSync(GRAPH_MANIFEST_PATH)) {
    return { graph: null, manifest: null }
  }

  cachedGraph = JSON.parse(readFileSync(GRAPH_JSON_PATH, 'utf-8')) as GraphData
  cachedManifest = JSON.parse(readFileSync(GRAPH_MANIFEST_PATH, 'utf-8')) as GraphManifest

  return { graph: cachedGraph, manifest: cachedManifest }
}
