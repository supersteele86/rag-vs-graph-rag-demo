# Implementation Plan: Application Foundation

**Branch**: `001-app-foundation` | **Date**: 2026-05-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-app-foundation/spec.md`

## Summary

Deliver a single TypeScript monorepo that boots a side-by-side RAG vs Graph RAG
demo from a fresh clone with zero environment variables. A Node.js backend
exposes (a) an HTTP API consumed by a React/Vite frontend rendering both
pipelines' results side-by-side, and (b) a local MCP server (stdio + HTTP)
advertising read-only retrieval tools (`retrieve_classical`, `retrieve_graph`,
`compare`, `list_sample_queries`, `corpus_status`). Both pipelines run
in-process against a shared, file-persisted set of indexes built by a single
`ingest` CLI command from a bundled corpus (overridable via flag/env). Classical
RAG uses a bundled in-process embedding model (Transformers.js / all-MiniLM-L6-v2)
over a flat JSON vector store; Graph RAG uses a deterministic noun-phrase +
co-occurrence extractor producing a JSON-persisted node/edge graph. An optional
Ollama-compatible endpoint, when configured via env vars, upgrades both
embeddings and entity-relation extraction without requiring any cloud API key.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (server, CLI, MCP),
TypeScript 5.x on the browser via Vite for the React UI.

**Primary Dependencies**:
- Backend: `fastify` (HTTP), `@modelcontextprotocol/sdk` (MCP server),
  `@xenova/transformers` (bundled local embeddings, ONNX runtime in-process),
  `compromise` (noun-phrase extraction for deterministic graph builder),
  `zod` (request/response schemas shared with frontend).
- Frontend: `react`, `react-dom`, `vite`, `@tanstack/react-query` (query
  state), Tailwind CSS (utility styling kept demo-scale), `mermaid` (static
  inline subgraph diagram rendered server-side or once at mount — no
  pan/zoom/hover per FR-031).
- Shared: `zod` types in a `packages/shared` workspace.
- Tooling: `pnpm` workspaces, `tsx` for running TS directly, `concurrently`
  for the cross-platform `pnpm dev` script, `vitest` for the small
  regression test suite (canonical-query non-empty checks).

**Storage**: Local filesystem only. Indexes persisted under `./data/indexes/`:
- `classical/vectors.jsonl` (one record per chunk: id, docId, text, vector).
- `classical/manifest.json` (corpus path, doc count, embedding model id,
  build timestamp).
- `graph/graph.json` (nodes, edges, mentions → chunk ids).
- `graph/manifest.json` (corpus path, node/edge counts, extractor strategy id,
  build timestamp).
- Bundled sample corpus committed under `./corpus/sample/` (plain `.md` /
  `.txt`).

**Testing**: `vitest` for unit + a thin integration suite. Per constitution
Principle "Tests are OPTIONAL ... only when they protect the comparison's
integrity": include exactly one regression test per pipeline asserting that
each bundled sample query returns non-empty retrieved context after ingest,
plus a smoke test that the MCP server lists the five required tools.

**Target Platform**: macOS, Linux, and Windows 10/11 (x64 or ARM64)
developer laptop, single-user `localhost`. Browsers: latest Chrome,
Firefox, Safari, Edge. Node 20+. No Docker, no cloud. All scripts,
persisted paths, and dev tooling MUST be cross-platform; persisted
corpus paths in manifests are stored repo-relative so indexes are
portable across OSes.

**Project Type**: Web application (React frontend + Node backend) with a CLI
(`ingest`) and an MCP server sharing the same backend modules.

**Performance Goals**:
- App cold start (web + MCP reachable) < 10s on a typical laptop (SC-004).
- A sample query renders both panels < 10s in stub/zero-LLM mode (SC-003).
- `ingest` on the bundled corpus completes < 5 min (SC-008).

**Constraints**:
- Fully offline-capable: no outbound network at runtime when no Ollama
  endpoint is configured. The embedding model file is downloaded once at
  install time by the package manager (via `@xenova/transformers` model
  cache primed in a `postinstall` step) and committed-cached or refreshed
  deterministically; running app + ingest after that does not require
  internet.
- No third-party API keys required (FR-020, SC-010).
- No Docker, no external services (FR-027).
- Secrets MUST NOT appear in logs (Constitution IV, FR-014).
- Cross-platform hygiene: dev/ingest/test scripts run unchanged on
  Windows PowerShell, Windows Terminal, macOS zsh, and Linux bash; no
  Unix-only shell features (`&` backgrounding, `cp`, env-var-prefix
  invocation) appear in documented commands. A `.gitattributes` pins
  `corpus/sample/** text eol=lf` so checked-out corpus bytes are
  identical across OSes and produce identical indexes (Principle III).

**Scale/Scope**: One developer, one machine, one browser tab. Bundled sample
corpus ~10–30 small documents. Indexes sized for in-memory load on startup.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Side-by-Side Comparability (NON-NEGOTIABLE) | PASS | Both pipelines accept the same corpus, the same query, and produce a symmetric `PipelineResult` (FR-005, FR-006, FR-015). The MCP `compare` tool returns the exact payload the UI renders (FR-019). |
| II. Demo-Scale Simplicity | PASS | Single repo, single Node process hosts both pipelines + HTTP + MCP. No external services; storage is local JSON. No vector DB, no graph DB. |
| III. Reproducibility | PASS | `pnpm-lock.yaml` pins all deps; bundled corpus is committed; ingest is idempotent (FR-025); `.env.example` documents every variable (FR-013). |
| IV. Transparent Observability | PASS | Each `PipelineResult` carries retrieved context + (optional) final prompt + raw model response when LLM is configured; ingest manifests record model + extractor identity (FR-029); stdout logging per query (FR-014). |
| V. Documented Quickstart | PASS | Top-level `README.md` and `specs/001-app-foundation/quickstart.md` cover prereqs, install, ingest, run, query, interpret output, and MCP connect. |

**Initial gate**: PASS — no violations, Complexity Tracking remains empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-app-foundation/
├── plan.md              # This file
├── spec.md              # Feature spec (existing)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── http-api.md
│   └── mcp-tools.md
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
rag-vs-graph-rag-demo/
├── apps/
│   ├── server/                      # Node backend (HTTP + MCP + CLI entrypoints)
│   │   ├── src/
│   │   │   ├── http/                # Fastify routes: POST /query, GET /sample-queries, GET /corpus-status
│   │   │   ├── mcp/                 # MCP server registering the 5 read-only tools
│   │   │   ├── pipelines/
│   │   │   │   ├── classical/       # chunker, embedder, vector retriever
│   │   │   │   └── graph/           # extractor (deterministic + optional LLM), traversal retriever
│   │   │   ├── ingest/              # CLI: builds & persists both indexes
│   │   │   ├── config/              # env-var loader with zod schema + fail-fast
│   │   │   ├── storage/             # JSON readers/writers for ./data/indexes
│   │   │   └── index.ts             # boots HTTP + MCP together
│   │   └── tests/
│   │       ├── pipelines.canonical.test.ts   # non-empty retrieval per pipeline
│   │       └── mcp.tools.test.ts             # MCP advertises the 5 tools
│   └── web/                         # React + Vite frontend
│       ├── src/
│       │   ├── components/
│       │   │   ├── QueryInput.tsx
│       │   │   ├── SampleQueries.tsx
│       │   │   ├── PipelinePanel.tsx           # symmetric panel used twice
│       │   │   └── GraphSubgraphDiagram.tsx    # static mermaid render, FR-031
│       │   ├── pages/Home.tsx
│       │   └── api/client.ts                   # typed via packages/shared
│       └── index.html
├── packages/
│   └── shared/                      # zod schemas + TS types shared across apps
│       └── src/{query.ts,pipeline-result.ts,corpus-status.ts}
├── corpus/sample/                   # bundled documents (FR-022)
├── data/indexes/                    # gitignored; populated by `pnpm ingest`
├── .env.example                     # FR-013
├── .gitattributes                   # pins corpus/sample/** to LF for cross-OS reproducibility
├── README.md                        # quickstart (Principle V)
├── pnpm-workspace.yaml
├── pnpm-lock.yaml                   # FR-012
├── package.json                     # workspace scripts: dev, ingest, mcp, build, test
└── tsconfig.base.json
```

**Structure Decision**: A pnpm-workspace monorepo with `apps/server`,
`apps/web`, and `packages/shared`. The server hosts HTTP, MCP, and the
ingest CLI in a single Node process / single bundle so both pipelines and
both interaction surfaces (UI, MCP) provably share the exact same retriever
modules and the exact same on-disk indexes (Principle I, FR-019). The web
app is a separate Vite app to keep the UI buildable and the response
contract crisp; it consumes only the typed HTTP API.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No violations. Section intentionally left empty.*
