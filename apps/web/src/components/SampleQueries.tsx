import { useQuery } from '@tanstack/react-query'
import { getSampleQueries } from '../api/client.ts'

interface SampleQueriesProps {
  onSelect: (text: string) => void
}

export function SampleQueries({ onSelect }: SampleQueriesProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['sample-queries'],
    queryFn: getSampleQueries,
  })

  if (isLoading) return <p className="text-xs text-gray-400">Loading sample queries…</p>
  if (isError) return null

  return (
    <div className="flex flex-wrap gap-2">
      {data?.queries.map((q) => (
        <button
          key={q.id}
          title={q.note ?? undefined}
          className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
          onClick={() => onSelect(q.text)}
        >
          {q.text.length > 60 ? q.text.slice(0, 57) + '…' : q.text}
        </button>
      ))}
    </div>
  )
}
