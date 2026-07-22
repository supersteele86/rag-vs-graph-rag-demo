import { useState, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { QueryInput } from '../components/QueryInput.tsx'
import { SampleQueries } from '../components/SampleQueries.tsx'
import { PipelinePanel } from '../components/PipelinePanel.tsx'
import { CorpusStatusBanner } from '../components/CorpusStatusBanner.tsx'
import { ResultSkeleton } from '../components/ResultSkeleton.tsx'
import { ErrorBoundary } from '../components/ErrorBoundary.tsx'
import { postQuery } from '../api/client.ts'
import type { QueryResponse } from '@rgrd/shared'

export function Home() {
  const [inputText, setInputText] = useState('')
  const [latestQueryId, setLatestQueryId] = useState<string | null>(null)
  const [displayedResult, setDisplayedResult] = useState<QueryResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inFlightQueryId = useRef<string | null>(null)

  const mutation = useMutation({
    mutationFn: async (text: string) => {
      const thisId = crypto.randomUUID()
      inFlightQueryId.current = thisId
      setLatestQueryId(thisId)
      const result = await postQuery(text)
      return { result, thisId }
    },
    onSuccess: ({ result, thisId }) => {
      if (thisId === inFlightQueryId.current) {
        setDisplayedResult(result)
        setError(null)
      }
    },
    onError: (err: Error) => {
      setError(err.message)
    },
  })

  function handleSubmit() {
    if (!inputText.trim() || mutation.isPending) return
    mutation.mutate(inputText)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">RAG vs Graph RAG</h1>
        <p className="text-sm text-gray-500">Side-by-side retrieval comparison demo</p>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-6">
        <CorpusStatusBanner />

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          <QueryInput
            value={inputText}
            onChange={setInputText}
            onSubmit={handleSubmit}
            isLoading={mutation.isPending}
          />
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
              Sample queries
            </p>
            <SampleQueries onSelect={setInputText} />
          </div>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {mutation.isPending && <ResultSkeleton />}

        {displayedResult && !mutation.isPending && (
          <ErrorBoundary>
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <PipelinePanel result={displayedResult.results.classical} />
              <PipelinePanel result={displayedResult.results.graph} />
            </section>
          </ErrorBoundary>
        )}

        {!displayedResult && !mutation.isPending && (
          <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center text-gray-400">
            <p className="text-sm">Submit a query to see side-by-side results</p>
          </div>
        )}
      </main>
    </div>
  )
}
