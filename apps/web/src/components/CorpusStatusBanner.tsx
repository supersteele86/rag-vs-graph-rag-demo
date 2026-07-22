import { useQuery } from '@tanstack/react-query'
import { getCorpusStatus } from '../api/client.ts'

export function CorpusStatusBanner() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['corpus-status'],
    queryFn: getCorpusStatus,
    refetchInterval: 30_000,
  })

  if (isLoading || isError || !data) return null

  if (data.ingested) {
    const classicalInfo = data.classical
      ? `${data.classical.documentCount} docs / ${data.classical.chunkCount} chunks`
      : ''
    const graphInfo = data.graph
      ? `${data.graph.nodeCount} nodes / ${data.graph.edgeCount} edges`
      : ''
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-xs text-green-800 flex items-center gap-3">
        <span className="font-semibold">Corpus ingested</span>
        {classicalInfo && <span className="text-green-600">Classical: {classicalInfo}</span>}
        {graphInfo && <span className="text-green-600">Graph: {graphInfo}</span>}
        {!data.llmConfigured && (
          <span className="text-amber-600 font-medium">No LLM — retrieval only</span>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
      <span className="font-semibold">Corpus not ingested</span>
      {' — '}run <code className="font-mono bg-amber-100 px-1 rounded">pnpm ingest</code> to get started.
    </div>
  )
}
