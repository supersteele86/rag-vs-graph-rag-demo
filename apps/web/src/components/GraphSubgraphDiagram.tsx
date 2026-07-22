import { useEffect, useRef } from 'react'
import mermaid from 'mermaid'

interface GraphSubgraphDiagramProps {
  mermaidDef: string
}

let mermaidInitialized = false

export function GraphSubgraphDiagram({ mermaidDef }: GraphSubgraphDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mermaidInitialized) {
      mermaid.initialize({ startOnLoad: false, theme: 'neutral' })
      mermaidInitialized = true
    }

    const container = containerRef.current
    if (!container || !mermaidDef.trim()) return

    const id = `mermaid-${Math.random().toString(36).slice(2)}`

    mermaid.render(id, mermaidDef).then(({ svg }) => {
      if (containerRef.current) {
        containerRef.current.innerHTML = svg
      }
    }).catch(() => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '<p class="text-xs text-red-500">Diagram render error</p>'
      }
    })
  }, [mermaidDef])

  if (!mermaidDef.trim()) return null

  return (
    <div
      ref={containerRef}
      className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-3"
      aria-label="Subgraph diagram"
    />
  )
}
