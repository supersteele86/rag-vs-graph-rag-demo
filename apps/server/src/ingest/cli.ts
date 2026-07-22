import { resolveCorpusPath } from '../storage/paths.js'
import { ingest } from './ingest.js'
import { logError } from '../logging/logger.js'

const corpusArg = process.argv[2]
const corpusPath = resolveCorpusPath(corpusArg)

ingest(corpusPath).catch((err) => {
  logError('Ingest failed', err)
  process.exit(1)
})
