# Phase 1 Data Model: Application Foundation

All entities below are persisted as JSON on the local filesystem under
`./data/indexes/` or shipped in `./corpus/`. Field types are stated in
TypeScript shorthand; the source of truth is the zod schemas in
`packages/shared/src/`.

## Query

A single user-submitted natural-language question.

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` (uuid v4) | Generated server-side on receipt; correlates the two `PipelineResult`s. |
| `text` | `string` (1–2000 chars) | Trimmed; rejected if empty (FR-016). |
| `submittedAt` | `string` (ISO-8601) | Server clock. |

**Validation**: `text` MUST be non-empty after trim; otherwise the HTTP API
returns 400 and never invokes either pipeline.

## PipelineResult

The structured output of one pipeline for one query. Both pipelines MUST
populate the same shape (FR-015).

| Field | Type | Notes |
|-------|------|-------|
| `queryId` | `string` | FK → `Query.id`. |
| `pipeline` | `"classical" \| "graph"` | Stable identifier; UI labels derive from this. |
| `answer` | `{ kind: "generated"; text: string } \| { kind: "absent"; reason: "no_llm_configured" \| "no_corpus_ingested" \| "error" }` | Discriminated union; when `kind === "absent"` and `reason === "no_llm_configured"`, the UI shows the labeled retrieval-only state (FR-009, FR-006). |
| `retrievedContext` | `RetrievedContext` | See below — discriminated by `pipeline`. |
| `error` | `{ message: string } \| null` | Set when one pipeline fails while the other succeeds (Edge Cases). |
| `timings` | `{ retrievalMs: number; answerMs: number \| null }` | For the details view; satisfies Principle IV. |
| `model` | `{ embedding: string \| null; llm: string \| null; extractionStrategy: "deterministic_np_cooccurrence" \| "llm_based" \| null }` | Mirrored from the active manifests (FR-029). |

### RetrievedContext (classical)

```ts
{
  pipeline: "classical",
  chunks: Array<{
    id: string,           // chunk id
    docId: string,        // source document id
    docPath: string,      // path relative to corpus root
    score: number,        // cosine similarity
    text: string          // chunk text shown verbatim
  }>
}
```

### RetrievedContext (graph)

```ts
{
  pipeline: "graph",
  nodes: Array<{ id: string, label: string, kind: "entity" }>,
  edges: Array<{ id: string, source: string, target: string, label: string, weight: number }>,
  mentions: Array<{ nodeId: string, docId: string, chunkId: string, snippet: string }>,
  subgraphMermaid: string   // pre-rendered `graph TD ...` for FR-031 inline static diagram
}
```

## Corpus

The shared body of source material both pipelines retrieve against.

| Field | Type | Notes |
|-------|------|-------|
| `path` | `string` | Absolute path; defaults to `./corpus/sample`. Overridable via `--corpus <path>` flag or `CORPUS_PATH` env var (FR-024). |
| `documentCount` | `number` | Computed at ingest. |
| `documents` | `Array<{ id, path, byteSize, ingestedAt }>` | Recorded in both manifests so they refer to the same source. |

## ClassicalIndex

Persisted artifact from ingesting the corpus for classical RAG.

- Files: `data/indexes/classical/vectors.jsonl`,
  `data/indexes/classical/manifest.json`.
- `vectors.jsonl` records: `{ id, docId, docPath, chunkIndex, text, vector: number[] }`, one per line.
- `manifest.json`:

| Field | Type | Notes |
|-------|------|-------|
| `corpusPath` | `string` | |
| `documentCount` | `number` | |
| `chunkCount` | `number` | |
| `embeddingModel` | `string` | e.g., `Xenova/all-MiniLM-L6-v2` or `ollama:<model>`. |
| `embeddingDim` | `number` | |
| `buildStartedAt` | ISO-8601 | |
| `buildCompletedAt` | ISO-8601 | |

## GraphIndex

Persisted artifact from ingesting the corpus for Graph RAG.

- Files: `data/indexes/graph/graph.json`, `data/indexes/graph/manifest.json`.
- `graph.json`: `{ nodes, edges, mentions }` matching the `RetrievedContext`
  shapes above (mentions reference chunk ids that exist in the classical
  index — same chunker is shared across pipelines for symmetry).
- `manifest.json`:

| Field | Type | Notes |
|-------|------|-------|
| `corpusPath` | `string` | Must equal the classical manifest's value; ingest enforces this. |
| `nodeCount` | `number` | |
| `edgeCount` | `number` | |
| `extractionStrategy` | `"deterministic_np_cooccurrence" \| "llm_based"` | FR-029. |
| `extractionModel` | `string \| null` | LLM model id if `llm_based`, else null. |
| `buildStartedAt` | ISO-8601 | |
| `buildCompletedAt` | ISO-8601 | |

## SampleQuery

Curated, pre-defined query strings surfaced in the UI and via
`list_sample_queries()` (FR-008, FR-018).

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` (slug) | Stable; usable as a React key. |
| `text` | `string` | Click-to-fill into the input. |
| `note` | `string \| null` | Optional one-line "why this query is interesting". |

Stored as a single committed JSON file `apps/server/src/data/sample-queries.json`
so the same file is the source of truth for both the UI fetch and the MCP tool.

## CorpusStatus (derived view, not a separate entity)

Returned by `GET /corpus-status` and `corpus_status()`. Composed at request
time from the two manifests; never persisted as its own file.

```ts
{
  ingested: boolean,
  classical: { documentCount, chunkCount, embeddingModel, embeddingDim, buildCompletedAt } | null,
  graph: { nodeCount, edgeCount, extractionStrategy, extractionModel, buildCompletedAt } | null,
  llmConfigured: boolean
}
```

## State transitions

The application has three observable states, surfaced symmetrically on both
pipeline panels and in `corpus_status()`:

1. **No corpus ingested** — neither manifest exists. UI and MCP return the
   labeled "no corpus ingested — run the ingest command" state (FR-026).
2. **Corpus ingested, no LLM configured** — both manifests exist;
   `llmConfigured === false`. Retrieval populated; answer field is
   `{ kind: "absent", reason: "no_llm_configured" }` (FR-009).
3. **Corpus ingested, LLM configured** — both manifests exist;
   `llmConfigured === true`. Retrieval populated; answer field is
   `{ kind: "generated", text }` (FR-021).

Transitions are one-way per run: changing config or re-ingesting requires
a restart (acceptable at demo scale, Principle II).
