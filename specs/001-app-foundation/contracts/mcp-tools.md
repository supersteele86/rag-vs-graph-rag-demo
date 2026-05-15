# MCP Tools Contract

The application exposes a local MCP server backed by
`@modelcontextprotocol/sdk`. Per FR-018 / FR-030 it advertises exactly the
five read-only tools below and no mutating tools. The server operates
against the same pipeline modules and the same on-disk indexes as the HTTP
API (FR-019), so equivalent invocations return equivalent payloads.

The MCP server is reachable two ways out of the box:

1. **stdio** (default for Claude Desktop / Windsurf / Cursor). The
   quickstart documents the JSON snippet evaluators paste into their AI
   tool's MCP config.
2. **HTTP** on `http://localhost:${MCP_HTTP_PORT}` (default `5175`),
   provided as an alternative transport for clients that prefer it. The
   tool definitions are identical across transports.

## Tool: `retrieve_classical`

- **Description**: "Retrieved context from the classical RAG pipeline for
  the given query."
- **Input**: `{ "query": string }` — non-empty, 1–2000 chars after trim.
- **Output**: the `PipelineResult` for the classical pipeline (see
  `../data-model.md`). When no corpus is ingested, returns the labeled
  `answer.kind === "absent"` / `reason === "no_corpus_ingested"` payload
  rather than an empty success (FR-026 edge case).

## Tool: `retrieve_graph`

- **Description**: "Retrieved context and traversal evidence from the
  Graph RAG pipeline for the given query."
- **Input**: `{ "query": string }`.
- **Output**: the `PipelineResult` for the graph pipeline, including
  `subgraphMermaid` so an MCP client can render the same static diagram
  the UI shows (FR-031).

## Tool: `compare`

- **Description**: "Both pipelines' results in a single side-by-side
  payload, structurally equivalent to what the web UI renders for the
  same query."
- **Input**: `{ "query": string }`.
- **Output**: the exact `POST /query` 200 payload defined in
  `./http-api.md`. This is the contract that anchors FR-019.

## Tool: `list_sample_queries`

- **Description**: "The curated sample queries surfaced in the web UI."
- **Input**: `{}`.
- **Output**: `{ "queries": SampleQuery[] }` — same payload as
  `GET /sample-queries`.

## Tool: `corpus_status`

- **Description**: "Whether ingest has run, which embedding model and
  extraction strategy were used, and document / node / edge counts."
- **Input**: `{}`.
- **Output**: the `CorpusStatus` payload defined in
  `./http-api.md` (`GET /corpus-status` response body).

## Out-of-scope (must NOT be advertised, per FR-030)

The following tools MUST NOT appear in the MCP tool list for this
foundation slice; they remain CLI- and/or UI-driven:

- `ingest`, `reingest`, `clear_indexes`
- `set_corpus_path`, `set_llm_provider`, any other configuration mutation
- Any tool that writes to disk or mutates in-memory indexes

A test in `apps/server/tests/mcp.tools.test.ts` asserts the advertised
tool list is exactly the five tools above.

## Error envelope

Errors are returned via MCP's standard tool-error channel, with `message`
text that mirrors the HTTP API error model. Per Principle IV, error
messages are human-readable and do not contain secrets.
