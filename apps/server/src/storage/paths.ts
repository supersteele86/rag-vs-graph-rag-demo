import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const repoRoot = resolve(__dirname, '../../../../')

export const REPO_ROOT = repoRoot

export const CORPUS_SAMPLE_PATH = join(repoRoot, 'corpus', 'sample')

export const CLASSICAL_INDEX_DIR = join(repoRoot, 'data', 'indexes', 'classical')
export const CLASSICAL_VECTORS_PATH = join(CLASSICAL_INDEX_DIR, 'vectors.jsonl')
export const CLASSICAL_MANIFEST_PATH = join(CLASSICAL_INDEX_DIR, 'manifest.json')

export const GRAPH_INDEX_DIR = join(repoRoot, 'data', 'indexes', 'graph')
export const GRAPH_JSON_PATH = join(GRAPH_INDEX_DIR, 'graph.json')
export const GRAPH_MANIFEST_PATH = join(GRAPH_INDEX_DIR, 'manifest.json')

export function resolveCorpusPath(corpusPath?: string): string {
  if (corpusPath) {
    return resolve(corpusPath)
  }
  return CORPUS_SAMPLE_PATH
}
