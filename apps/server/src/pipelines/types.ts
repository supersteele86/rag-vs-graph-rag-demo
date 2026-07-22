import type { PipelineResult } from '@rgrd/shared'

export interface Pipeline {
  retrieve(queryId: string, text: string): Promise<PipelineResult>
}
