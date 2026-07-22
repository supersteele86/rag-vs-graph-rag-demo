import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname, relative } from 'node:path'
import { REPO_ROOT } from '../storage/paths.js'

export interface SourceDocument {
  id: string
  path: string
  text: string
  byteSize: number
}

function collectFiles(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      collectFiles(full, found)
    } else {
      const ext = extname(entry).toLowerCase()
      if (ext === '.md' || ext === '.txt') {
        found.push(full)
      }
    }
  }
  return found
}

export function loadDocuments(corpusPath: string): SourceDocument[] {
  const files = collectFiles(corpusPath)
  return files.map((fullPath) => {
    const text = readFileSync(fullPath, 'utf-8')
    const repoRelative = relative(REPO_ROOT, fullPath)
    const id = repoRelative.replace(/[/\\]/g, '-').replace(/\.[^.]+$/, '')
    return {
      id,
      path: repoRelative,
      text,
      byteSize: Buffer.byteLength(text, 'utf-8'),
    }
  })
}
