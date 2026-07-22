import type { RetrievedContextGraph } from '@rgrd/shared'

interface GraphEvidenceListProps {
  context: RetrievedContextGraph
}

export function GraphEvidenceList({ context }: GraphEvidenceListProps) {
  return (
    <div className="space-y-4 text-xs">
      {context.nodes.length > 0 && (
        <div>
          <h4 className="mb-1 font-semibold text-gray-600 uppercase tracking-wide">Nodes</h4>
          <ul className="space-y-1">
            {context.nodes.map((node) => (
              <li key={node.id} className="flex items-center gap-2">
                <span className="rounded bg-purple-100 px-1.5 py-0.5 text-purple-700 font-mono">
                  {node.kind}
                </span>
                <span className="text-gray-800">{node.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {context.edges.length > 0 && (
        <div>
          <h4 className="mb-1 font-semibold text-gray-600 uppercase tracking-wide">Edges</h4>
          <ul className="space-y-1">
            {context.edges.map((edge) => (
              <li key={edge.id} className="flex items-center gap-1 text-gray-700">
                <span className="font-medium">{edge.source}</span>
                <span className="text-gray-400 mx-1">—{edge.label}→</span>
                <span className="font-medium">{edge.target}</span>
                <span className="ml-auto text-gray-400">w={edge.weight.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {context.mentions.length > 0 && (
        <div>
          <h4 className="mb-1 font-semibold text-gray-600 uppercase tracking-wide">Mentions</h4>
          <ul className="space-y-1">
            {context.mentions.map((m, i) => (
              <li key={i} className="text-gray-600 italic">
                "{m.snippet}" <span className="not-italic text-gray-400">({m.docId})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {context.nodes.length === 0 && context.edges.length === 0 && (
        <p className="text-gray-400 italic">No graph evidence retrieved.</p>
      )}
    </div>
  )
}
