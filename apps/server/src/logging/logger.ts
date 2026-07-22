import type { PipelineResult } from '@rgrd/shared'

function redact(value: string): string {
  try {
    const url = new URL(value)
    if (url.username || url.password) {
      url.username = '***'
      url.password = '***'
      return url.toString()
    }
  } catch {
    // not a URL
  }
  return value
}

export function logQueryResult(result: PipelineResult): void {
  const { queryId, pipeline, retrievedContext, answer, timings } = result
  const answerKind = answer.kind
  const ms = `${timings.retrievalMs}+${timings.answerMs ?? 0}`

  if (pipeline === 'classical' && retrievedContext.pipeline === 'classical') {
    const n = retrievedContext.chunks.length
    process.stdout.write(
      `[query:${queryId}] classical retrieved=${n} answerKind=${answerKind} ms=${ms}\n`,
    )
  } else if (pipeline === 'graph' && retrievedContext.pipeline === 'graph') {
    const nodes = retrievedContext.nodes.length
    const edges = retrievedContext.edges.length
    process.stdout.write(
      `[query:${queryId}] graph     retrieved=${nodes}/${edges} answerKind=${answerKind} ms=${ms}\n`,
    )
  }
}

export function logInfo(message: string): void {
  process.stdout.write(`[info] ${message}\n`)
}

export function logError(message: string, err?: unknown): void {
  const detail = err instanceof Error ? ` ${err.message}` : ''
  process.stderr.write(`[error] ${message}${detail}\n`)
}

export { redact }
