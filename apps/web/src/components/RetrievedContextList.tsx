import type { RetrievedContextClassical } from '@rgrd/shared'

interface RetrievedContextListProps {
  context: RetrievedContextClassical
}

export function RetrievedContextList({ context }: RetrievedContextListProps) {
  if (context.chunks.length === 0) {
    return <p className="text-xs text-gray-400 italic">No chunks retrieved.</p>
  }

  return (
    <div className="space-y-3">
      {context.chunks.map((chunk) => (
        <div key={chunk.id} className="rounded-lg border border-gray-200 bg-white p-3 text-xs">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="font-mono text-gray-500 truncate">{chunk.docPath}</span>
            <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-blue-700 font-medium">
              {chunk.score.toFixed(3)}
            </span>
          </div>
          <p className="text-gray-700 leading-relaxed">{chunk.text}</p>
        </div>
      ))}
    </div>
  )
}
