import { useState } from 'react'
import type { PipelineResult } from '@rgrd/shared'
import { RetrievedContextList } from './RetrievedContextList.tsx'
import { GraphEvidenceList } from './GraphEvidenceList.tsx'
import { GraphSubgraphDiagram } from './GraphSubgraphDiagram.tsx'

interface PipelinePanelProps {
  result: PipelineResult
}

function AnswerLabel({ result }: { result: PipelineResult }) {
  const { answer } = result
  if (answer.kind === 'generated') {
    return <p className="text-sm text-gray-800 whitespace-pre-wrap">{answer.text}</p>
  }
  const labels: Record<string, string> = {
    no_llm_configured: 'No LLM configured — retrieval only',
    no_corpus_ingested: 'No corpus ingested — run the ingest command',
    error: 'Pipeline error',
  }
  return (
    <p className="text-sm text-amber-700 font-medium">{labels[answer.reason] ?? answer.reason}</p>
  )
}

function ContextSummary({ result }: { result: PipelineResult }) {
  const ctx = result.retrievedContext
  if (ctx.pipeline === 'classical') {
    return (
      <p className="text-xs text-gray-500">
        {ctx.chunks.length} chunk{ctx.chunks.length !== 1 ? 's' : ''} retrieved
      </p>
    )
  }
  return (
    <p className="text-xs text-gray-500">
      {ctx.nodes.length} node{ctx.nodes.length !== 1 ? 's' : ''}, {ctx.edges.length} edge
      {ctx.edges.length !== 1 ? 's' : ''} retrieved
    </p>
  )
}

export function PipelinePanel({ result }: PipelinePanelProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)

  const label = result.pipeline === 'classical' ? 'Classical RAG' : 'Graph RAG'
  const accentClass =
    result.pipeline === 'classical'
      ? 'border-blue-200 bg-blue-50'
      : 'border-purple-200 bg-purple-50'
  const badgeClass =
    result.pipeline === 'classical'
      ? 'bg-blue-100 text-blue-800'
      : 'bg-purple-100 text-purple-800'

  const ctx = result.retrievedContext

  return (
    <div className={`flex flex-col gap-4 rounded-xl border-2 p-5 shadow-sm ${accentClass}`}>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${badgeClass}`}>
          {label}
        </span>
        {result.error && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">Error</span>
        )}
      </div>

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Answer
        </h3>
        <AnswerLabel result={result} />
      </div>

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Retrieved Context
        </h3>
        <ContextSummary result={result} />
      </div>

      <button
        className="self-start rounded-md border border-gray-300 bg-white px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
        onClick={() => setDetailsOpen((o) => !o)}
      >
        {detailsOpen ? '▲ Hide Details' : '▼ Show Details'}
      </button>

      {detailsOpen && (
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Retrieved Context (Full)
            </h3>
            {ctx.pipeline === 'classical' ? (
              <RetrievedContextList context={ctx} />
            ) : (
              <>
                <GraphEvidenceList context={ctx} />
                {ctx.subgraphMermaid && (
                  <div className="mt-3">
                    <h4 className="mb-1 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Subgraph
                    </h4>
                    <GraphSubgraphDiagram mermaidDef={ctx.subgraphMermaid} />
                  </div>
                )}
              </>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Metadata
            </h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <dt className="text-gray-500">Retrieval</dt>
              <dd className="text-gray-800">{result.timings.retrievalMs} ms</dd>
              <dt className="text-gray-500">Answer</dt>
              <dd className="text-gray-800">
                {result.timings.answerMs !== null ? `${result.timings.answerMs} ms` : '—'}
              </dd>
              <dt className="text-gray-500">Embedding</dt>
              <dd className="text-gray-800 truncate">{result.model.embedding ?? '—'}</dd>
              <dt className="text-gray-500">LLM</dt>
              <dd className="text-gray-800 truncate">{result.model.llm ?? '—'}</dd>
              <dt className="text-gray-500">Extraction</dt>
              <dd className="text-gray-800 truncate">{result.model.extractionStrategy ?? '—'}</dd>
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
