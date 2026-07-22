export interface Chunk {
  id: string
  docId: string
  docPath: string
  chunkIndex: number
  text: string
}

const CHUNK_SIZE = 512
const OVERLAP = 64

export function chunkDocument(docId: string, docPath: string, text: string): Chunk[] {
  const chunks: Chunk[] = []
  let start = 0
  let chunkIndex = 0

  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length)
    const chunkText = text.slice(start, end).trim()

    if (chunkText.length > 0) {
      chunks.push({
        id: `${docId}-chunk-${chunkIndex}`,
        docId,
        docPath,
        chunkIndex,
        text: chunkText,
      })
      chunkIndex++
    }

    if (end >= text.length) break
    start = end - OVERLAP
  }

  return chunks
}
