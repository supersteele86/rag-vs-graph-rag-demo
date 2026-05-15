# HTTP API Contract

The backend exposes a small JSON HTTP API on `http://localhost:${PORT}`
(default `PORT=5174`). All responses are `application/json; charset=utf-8`.
All schemas are mirrored as zod definitions in `packages/shared/src/` and
imported by both the server and the web client.

## `POST /query`

Submit a natural-language query and receive both pipelines' results.

### Request

```json
{
  "text": "What is graph retrieval-augmented generation?"
}
```

- `text`: required, string, 1–2000 chars after trimming.

### Responses

**200 OK**

```json
{
  "queryId": "5b1f...uuid",
  "submittedAt": "2026-05-15T17:45:00.000Z",
  "results": {
    "classical": { /* PipelineResult */ },
    "graph":     { /* PipelineResult */ }
  }
}
```

The `results.classical` and `results.graph` objects conform to the
`PipelineResult` shape defined in `../data-model.md`. The top-level
`results` object always contains both keys — when one pipeline fails the
other's payload is still returned, and the failing pipeline's
`PipelineResult.error` is populated (Edge Cases).

**400 Bad Request** — empty or oversized `text`:

```json
{ "error": "query_text_required", "message": "Query text must be 1–2000 chars after trimming." }
```

**503 Service Unavailable** — corpus not ingested:

The endpoint still returns **200 OK** with both `PipelineResult.answer.kind`
set to `"absent"` and `reason: "no_corpus_ingested"`; it does NOT return
503. This preserves the "never a blank panel" guarantee (SC-002, FR-026).

## `GET /sample-queries`

Return the curated sample queries (FR-008).

**200 OK**

```json
{
  "queries": [
    { "id": "graph-vs-rag-overview", "text": "...", "note": "..." },
    ...
  ]
}
```

## `GET /corpus-status`

Return the `CorpusStatus` view defined in `../data-model.md`.

**200 OK**

```json
{
  "ingested": true,
  "classical": { "documentCount": 12, "chunkCount": 184, "embeddingModel": "Xenova/all-MiniLM-L6-v2", "embeddingDim": 384, "buildCompletedAt": "..." },
  "graph":     { "nodeCount": 87, "edgeCount": 134, "extractionStrategy": "deterministic_np_cooccurrence", "extractionModel": null, "buildCompletedAt": "..." },
  "llmConfigured": false
}
```

When the corpus has not yet been ingested, `ingested` is `false` and
`classical` / `graph` are `null`.

## `GET /healthz`

Liveness check used by the dev script and quickstart smoke-test.

**200 OK** — `{ "status": "ok" }`

## Error model

All non-2xx responses share:

```json
{ "error": "<machine_code>", "message": "<human readable>" }
```

`error` codes are stable enums used for tests; `message` is for humans.

## Logging contract (per FR-014)

For every `POST /query` request the server emits two human-readable lines
to stdout (one per pipeline) of the form:

```
[query:<id>] classical retrieved=<n_chunks> answerKind=<kind> ms=<retrievalMs>+<answerMs>
[query:<id>] graph     retrieved=<n_nodes>/<n_edges> answerKind=<kind> ms=<retrievalMs>+<answerMs>
```

Secrets (API keys, Ollama URLs containing credentials) MUST NOT be logged.
