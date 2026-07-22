import { mkdirSync, writeFileSync, appendFileSync, existsSync } from 'node:fs'
import {
  CLASSICAL_INDEX_DIR,
  CLASSICAL_VECTORS_PATH,
  CLASSICAL_MANIFEST_PATH,
  GRAPH_INDEX_DIR,
  GRAPH_JSON_PATH,
  GRAPH_MANIFEST_PATH,
} from '../storage/paths.js'
import { loadDocuments } from './document-loader.js'
import { chunkDocument } from '../pipelines/classical/chunker.js'
import { embed, embeddingModelId, embeddingDim } from '../pipelines/classical/embedder.js'
import { buildGraph } from '../pipelines/graph/extractor-deterministic.js'
import { logInfo, logError } from '../logging/logger.js'

export async function ingest(corpusPath: string): Promise<void> {
  logInfo(`Loading documents from ${corpusPath}`)
  const docs = loadDocuments(corpusPath)
  logInfo(`Found ${docs.length} document(s)`)

  mkdirSync(CLASSICAL_INDEX_DIR, { recursive: true })
  mkdirSync(GRAPH_INDEX_DIR, { recursive: true })

  if (existsSync(CLASSICAL_VECTORS_PATH)) {
    writeFileSync(CLASSICAL_VECTORS_PATH, '')
  }

  const allChunks: Array<{ chunkId: string; docId: string; text: string }> = []
  let totalChunks = 0

  for (const doc of docs) {
    logInfo(`Chunking ${doc.path}`)
    const chunks = chunkDocument(doc.id, doc.path, doc.text)
    logInfo(`  ${chunks.length} chunks — embedding…`)

    const texts = chunks.map((c) => c.text)
    const vectors = await embed(texts)

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      const record = {
        id: chunk.id,
        docId: chunk.docId,
        docPath: chunk.docPath,
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        vector: vectors[i],
      }
      appendFileSync(CLASSICAL_VECTORS_PATH, JSON.stringify(record) + '\n')
      allChunks.push({ chunkId: chunk.id, docId: chunk.docId, text: chunk.text })
      totalChunks++
    }
  }

  const classicalManifest = {
    documentCount: docs.length,
    chunkCount: totalChunks,
    embeddingModel: embeddingModelId,
    embeddingDim,
    buildCompletedAt: new Date().toISOString(),
  }
  writeFileSync(CLASSICAL_MANIFEST_PATH, JSON.stringify(classicalManifest, null, 2))
  logInfo(`Classical index: ${docs.length} docs, ${totalChunks} chunks → ${CLASSICAL_VECTORS_PATH}`)

  logInfo('Building graph…')
  const { nodes, edges, mentions } = buildGraph(allChunks)
  const graphData = { nodes, edges, mentions }
  writeFileSync(GRAPH_JSON_PATH, JSON.stringify(graphData, null, 2))

  const graphManifest = {
    nodeCount: nodes.length,
    edgeCount: edges.length,
    extractionStrategy: 'deterministic_np_cooccurrence',
    extractionModel: null,
    buildCompletedAt: new Date().toISOString(),
  }
  writeFileSync(GRAPH_MANIFEST_PATH, JSON.stringify(graphManifest, null, 2))
  logInfo(`Graph index: ${nodes.length} nodes, ${edges.length} edges → ${GRAPH_JSON_PATH}`)
}
