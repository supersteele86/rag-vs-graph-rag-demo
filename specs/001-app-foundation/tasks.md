---
description: "Task list for feature 001-app-foundation"
---

# Tasks: Application Foundation

**Input**: Design documents from `/specs/001-app-foundation/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/http-api.md, contracts/mcp-tools.md, quickstart.md

**Tests included**: Yes — scoped per `plan.md` Decision 12 (canonical-query non-empty retrieval per pipeline, MCP tool-listing smoke test, config-loader fail-fast). No broader test suite per Constitution Principle on test scope.

**Organization**: Tasks are grouped by user story. Story labels: `[US1]` Run the demo end-to-end (P1), `[US2]` Inspect what each pipeline did (P2), `[US3]` Run without an LLM provider + MCP (P2), `[US4]` Configure via env vars (P3).

## Format: `[ID] [P?] [Story?] Description with file path`

- **[P]**: Different files, no dependency on incomplete tasks in this list — safe to parallelize.
- **[Story]**: Maps task to user story (omitted in Setup, Foundational, Polish).

## Path Conventions (from plan.md)

- Monorepo root: `/Users/chrissteele/git/improving/rag-vs-graph-rag-demo/`
- Server: `apps/server/src/`, tests: `apps/server/tests/`
- Web: `apps/web/src/`
- Shared types: `packages/shared/src/`
- Bundled corpus: `corpus/sample/`
- Persisted indexes (gitignored): `data/indexes/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Stand up the pnpm monorepo skeleton, tooling, and cross-platform hygiene before any feature code.

- [ ] T001 Create monorepo directory structure (`apps/server/src`, `apps/server/tests`, `apps/web/src`, `packages/shared/src`, `corpus/sample`, `data/indexes`) at repository root.
- [ ] T002 Write root `package.json` (workspace scripts placeholders: `dev`, `ingest`, `mcp`, `build`, `test`, `setup:env`), `pnpm-workspace.yaml` (lists `apps/*` and `packages/*`), and `tsconfig.base.json` at repo root.
- [ ] T003 [P] Write `.gitattributes` pinning `corpus/sample/** text eol=lf` and `.gitignore` excluding `data/indexes/`, `node_modules`, `.env`, `apps/web/dist`, `apps/server/dist` at repo root.
- [ ] T004 [P] Create `apps/server/package.json` (deps: `fastify`, `@modelcontextprotocol/sdk`, `@xenova/transformers`, `compromise`, `zod`, `tsx`; devDeps: `vitest`, `typescript`, `@types/node`) and `apps/server/tsconfig.json` extending the base.
- [ ] T005 [P] Create `apps/web/package.json` (deps: `react`, `react-dom`, `@tanstack/react-query`, `mermaid`, `zod`; devDeps: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer`), `apps/web/vite.config.ts`, `apps/web/tsconfig.json`, `apps/web/tailwind.config.ts`, `apps/web/postcss.config.cjs`, and `apps/web/src/index.css` (tailwind directives).
- [ ] T006 [P] Create `packages/shared/package.json` (dep: `zod`) and `packages/shared/tsconfig.json` extending the base.
- [ ] T007 [P] Add `.editorconfig` and root `.prettierrc` at repo root for consistent formatting across OSes.
- [ ] T008 Create initial top-level `README.md` with project title, one-paragraph description, and placeholder section headers (Prerequisites, Install, Ingest, Run, MCP, Troubleshooting) — body filled out by later tasks.

**Checkpoint**: `pnpm install` resolves cleanly; empty workspaces compile.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared zod schemas, paths, and logging that every user story depends on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete — the shared `PipelineResult` shape (FR-015) and the on-disk paths are referenced from every later task.

- [ ] T009 [P] Define `Query` and `QueryRequest` zod schemas in `packages/shared/src/query.ts` (text 1–2000 chars after trim, server-generated `id`, ISO `submittedAt`) per `data-model.md`.
- [ ] T010 [P] Define `PipelineResult`, `RetrievedContextClassical`, `RetrievedContextGraph`, and `QueryResponse` zod schemas in `packages/shared/src/pipeline-result.ts` per `data-model.md` (discriminated `answer` union with `kind: "generated" | "absent"` and `reason` enum `"no_llm_configured" | "no_corpus_ingested" | "error"`).
- [ ] T011 [P] Define `CorpusStatus` zod schema in `packages/shared/src/corpus-status.ts` per `data-model.md`.
- [ ] T012 [P] Define `SampleQuery` zod schema and `SampleQueriesResponse` in `packages/shared/src/sample-query.ts`.
- [ ] T013 Add barrel export `packages/shared/src/index.ts` re-exporting all schemas/types from T009–T012.
- [ ] T014 [P] Implement filesystem path helpers in `apps/server/src/storage/paths.ts` (repo-relative resolution of `data/indexes/classical/{vectors.jsonl,manifest.json}` and `data/indexes/graph/{graph.json,manifest.json}`, plus `corpus/sample` default; cross-platform via `node:path`).
- [ ] T015 [P] Implement stdout logger in `apps/server/src/logging/logger.ts` enforcing FR-014 (per-query human-readable line, no secrets — redact `OLLAMA_BASE_URL` userinfo and any `*_KEY` env values).
- [ ] T016 Bootstrap Fastify server in `apps/server/src/http/server.ts` (factory `buildServer()` returning a configured Fastify instance, no routes yet) and process entrypoint `apps/server/src/index.ts` that calls `buildServer().listen()` on `PORT` (default 5174).

**Checkpoint**: Shared types compile; `pnpm --filter @rgrd/server exec tsx src/index.ts` starts and is reachable on port 5174.

---

## Phase 3: User Story 1 - Run the demo end-to-end from a fresh clone (Priority: P1) 🎯 MVP

**Goal**: A reviewer clones the repo, runs one command, opens the browser, clicks a sample query, and sees both pipeline panels populate side-by-side. Per the spec's Independent Test, responses MAY be stubbed in this slice — real retrieval lands in US3.

**Independent Test**: Following only the README, run `pnpm install && pnpm dev`, open `http://localhost:5173`, click a sample query, observe two labeled result panels rendering data returned by the backend.

### Implementation for User Story 1

- [ ] T017 [P] [US1] Author bundled sample-query set in `apps/server/src/data/sample-queries.json` (at least 5 curated items with `id` slug, `text`, optional `note` — chosen so US3 can later show distinguishable cross-pipeline retrieval per SC-009).
- [ ] T018 [P] [US1] Add `GET /sample-queries` route in `apps/server/src/http/routes/sample-queries.ts` returning the JSON from T017 validated against the shared schema (FR-008).
- [ ] T019 [P] [US1] Add `GET /healthz` route in `apps/server/src/http/routes/healthz.ts` returning `{ status: "ok" }` per `contracts/http-api.md`.
- [ ] T020 [US1] Define the in-process pipeline contract `Pipeline` interface (`retrieve(queryId, text)` → `Promise<PipelineResult>`) in `apps/server/src/pipelines/types.ts` and a small `runBothPipelines` helper in `apps/server/src/pipelines/runner.ts` that invokes both pipelines in parallel and returns `{ classical, graph }`, propagating per-pipeline errors into `PipelineResult.error` without failing the other side (Edge Case: one fails, other succeeds).
- [ ] T021 [P] [US1] Implement stub classical pipeline in `apps/server/src/pipelines/classical/stub.ts` exporting a `Pipeline` that returns a fixed `PipelineResult` (`pipeline: "classical"`, two placeholder chunks, `answer.kind: "absent"`, `reason: "no_llm_configured"`).
- [ ] T022 [P] [US1] Implement stub graph pipeline in `apps/server/src/pipelines/graph/stub.ts` exporting a `Pipeline` returning a fixed `PipelineResult` (`pipeline: "graph"`, two placeholder nodes + one edge + one mention + a minimal valid `subgraphMermaid` string, `answer.kind: "absent"`, `reason: "no_llm_configured"`).
- [ ] T023 [US1] Add `POST /query` route in `apps/server/src/http/routes/query.ts`: validate body with shared `QueryRequest` schema, generate `queryId` (uuid v4) + `submittedAt`, reject empty/oversized text with `400 query_text_required` (FR-016), invoke `runBothPipelines` (T020) wired to stubs from T021/T022, log one stdout line per pipeline using the logger from T015.
- [ ] T024 [US1] Register routes T018/T019/T023 in `apps/server/src/http/server.ts` and enable JSON body parsing + CORS for `http://localhost:5173` only.
- [ ] T025 [P] [US1] Create `apps/web/index.html` and `apps/web/src/main.tsx` mounting `<App />` with the Tailwind stylesheet imported.
- [ ] T026 [P] [US1] Implement typed API client in `apps/web/src/api/client.ts` (functions `postQuery`, `getSampleQueries`, `getCorpusStatus`) using `fetch` + shared zod schemas from `packages/shared` for response parsing; base URL from `import.meta.env.VITE_API_BASE_URL` defaulting to `http://localhost:5174`.
- [ ] T027 [P] [US1] Implement `apps/web/src/components/QueryInput.tsx` (controlled textarea + Submit button, disables Submit on empty/whitespace-only input per FR-016).
- [ ] T028 [P] [US1] Implement `apps/web/src/components/SampleQueries.tsx` (fetches via `getSampleQueries`, renders a list of one-click chips that seed the input via a prop callback) per FR-008.
- [ ] T029 [P] [US1] Implement `apps/web/src/components/PipelinePanel.tsx` — symmetric panel taking a `PipelineResult` prop, rendering pipeline label, answer area (showing the `no_llm_configured` label when applicable per FR-009), and a collapsed retrieved-context summary (count of chunks or nodes/edges). Detail expansion lands in US2.
- [ ] T030 [US1] Implement `apps/web/src/pages/Home.tsx` orchestrating `QueryInput`, `SampleQueries`, submission via `postQuery`, and two side-by-side `<PipelinePanel />` instances (classical left, graph right) per FR-004; surfaces request errors with an inline banner. Handles the rapid-double-submit edge case (`spec.md` Edge Cases) by disabling Submit while a request is in flight AND keying displayed results by the latest server-issued `queryId` so a late-arriving earlier response cannot overwrite a newer one. The `@tanstack/react-query` mutation from T031 provides the in-flight signal; no separate test is required (covered by Constitution test-scope guidance).
- [ ] T031 [US1] Implement `apps/web/src/App.tsx` wrapping `<Home />` in a `QueryClientProvider` from `@tanstack/react-query`.
- [ ] T032 [US1] Add root `dev` script in `package.json` using `concurrently` (cross-platform, no `&` backgrounding) to run `pnpm --filter @rgrd/server exec tsx watch src/index.ts` and `pnpm --filter @rgrd/web exec vite` together; document the script in the README Run section (`apps/web` on 5173, `apps/server` on 5174 per `quickstart.md`).
- [ ] T033 [US1] Update `README.md` Install + Run sections so the Independent Test passes: clone → `pnpm install` → `pnpm dev` → open `http://localhost:5173` → click a sample query → see both panels render (FR-001, FR-011, SC-001).

**Checkpoint**: US1 is independently demonstrable end-to-end against stubs; both panels populate side-by-side; restart-then-resubmit works (Acceptance Scenario 3) because no per-process state is required.

---

## Phase 4: User Story 2 - Inspect what each pipeline did (Priority: P2)

**Goal**: For any query, the evaluator can expand each panel to inspect retrieved context, timings, and the model/extractor metadata behind the answer (Principle IV / FR-007 / FR-029 / FR-031).

**Independent Test**: Submit a query (still against US1 stubs is acceptable), toggle the details affordance on each panel, and see structured fields for retrieved context, timings, and model metadata — including, on the graph panel, a static inline subgraph diagram (FR-031).

### Implementation for User Story 2

- [ ] T034 [P] [US2] Implement `apps/web/src/components/RetrievedContextList.tsx` rendering the classical `chunks` array (id, docPath, score formatted to 3 decimals, full `text`) per `data-model.md`.
- [ ] T035 [P] [US2] Implement `apps/web/src/components/GraphEvidenceList.tsx` rendering the graph `nodes`, `edges`, and `mentions` arrays as readable labeled lists (FR-031 list portion).
- [ ] T036 [P] [US2] Implement `apps/web/src/components/GraphSubgraphDiagram.tsx` rendering `RetrievedContextGraph.subgraphMermaid` exactly once on mount via the `mermaid` package as inline SVG; no pan/zoom/hover handlers (FR-031 static-diagram portion).
- [ ] T037 [US2] Extend `apps/web/src/components/PipelinePanel.tsx` from T029 to add an expand/collapse "Details" affordance that, when open, renders T034 for `pipeline === "classical"` or T035 + T036 for `pipeline === "graph"`, plus a metadata sub-section showing `timings.retrievalMs`, `timings.answerMs`, `model.embedding`, `model.llm`, and `model.extractionStrategy` (FR-007, FR-029).
- [ ] T038 [US2] Extend the US1 stub pipelines (`apps/server/src/pipelines/classical/stub.ts`, `apps/server/src/pipelines/graph/stub.ts`) to populate `timings` (synthetic but realistic numbers) and `model` fields, and ensure the graph stub emits a non-empty valid `subgraphMermaid` string (e.g., `"graph TD\n  A[Alpha] --> B[Beta]"`) so T036 renders something meaningful before US3 wires in real data.

**Checkpoint**: US1 + US2 both work; details expansion is fully functional against stubs, ready to render real retrieval data without further UI changes once US3 lands.

---

## Phase 5: User Story 3 - Run the demo without an LLM provider + MCP (Priority: P2)

**Goal**: Real retrieval over a bundled corpus (FR-017, FR-022, FR-023, FR-027), idempotent ingest (FR-025), persisted indexes with manifests (FR-029), no-corpus state surfaced symmetrically (FR-026), and a local MCP server exposing the five read-only tools (FR-018, FR-030) so an evaluator can run the full retrieval-only flow with zero env vars.

**Independent Test**: From a fresh clone with no env vars: `pnpm install && pnpm ingest && pnpm dev`, then (a) submit a sample query in the UI and see distinguishable populated retrieved context on both panels with a "no LLM configured — retrieval only" answer label (SC-009, SC-010); (b) connect an MCP client to `pnpm mcp` (stdio) and successfully invoke `list_sample_queries`, `corpus_status`, and both `retrieve_*` tools (SC-007).

### Tests for User Story 3 ⚠️

> Write these tests FIRST against the real (not stub) pipelines so they fail until T039–T060 land, then pass.

- [ ] T039 [P] [US3] Author canonical-query non-empty retrieval test in `apps/server/tests/pipelines.canonical.test.ts` — for each entry in `sample-queries.json`, assert that the classical pipeline returns ≥1 chunk and the graph pipeline returns ≥1 node after ingest of the bundled sample corpus (per plan.md Decision 12). Additionally assert SC-009 distinguishability: at least one sample query MUST produce a non-equal evidence set across pipelines (i.e., the set of classical `chunks[].id` is not structurally equivalent to the set of graph `nodes[].id` + `edges[].id` for that query). Failure mode: the corpus or the query set is not exercising the comparison surface.
- [ ] T040 [P] [US3] Author MCP tool-listing smoke test in `apps/server/tests/mcp.tools.test.ts` asserting the MCP server advertises exactly the five tools: `retrieve_classical`, `retrieve_graph`, `compare`, `list_sample_queries`, `corpus_status` (FR-018) and no mutating tools (FR-030).

### Implementation for User Story 3

- [ ] T041 [P] [US3] Add bundled sample corpus under `corpus/sample/` (10–30 small `.md`/`.txt` documents committed to the repo, chosen so at least one sample query produces visibly distinguishable classical-vs-graph retrieval per SC-009; LF line endings enforced by `.gitattributes` from T003).
- [ ] T042 [P] [US3] Implement deterministic text chunker in `apps/server/src/pipelines/classical/chunker.ts` (~512-char windows with 64-char overlap, stable `chunkIndex` per doc).
- [ ] T043 [P] [US3] Implement embedder default in `apps/server/src/pipelines/classical/embedder.ts` using `@xenova/transformers` with `Xenova/all-MiniLM-L6-v2`, exposing `embed(texts: string[]): Promise<number[][]>` and reporting `modelId` + `dim` (plan.md Decision 5).
- [ ] T044 [P] [US3] Implement deterministic graph extractor in `apps/server/src/pipelines/graph/extractor-deterministic.ts` using `compromise` (noun-phrase entities lemma-normalized, co-occurrence edges within a sliding sentence window) per plan.md Decision 7; emits `{ nodes, edges, mentions }` matching the `RetrievedContextGraph` shape.
- [ ] T045 [P] [US3] Implement document loader in `apps/server/src/ingest/document-loader.ts` (recursively reads `.md` and `.txt` under a corpus path, returns `{ id, path, text, byteSize }[]` with repo-relative `path`).
- [ ] T046 [US3] Implement classical vector store in `apps/server/src/pipelines/classical/vector-store.ts` — `loadFromJsonl(path)` hydrates an in-memory array; `topK(queryVector, k)` returns cosine-similarity top-k (plan.md Decision 6).
- [ ] T047 [US3] Implement classical retriever in `apps/server/src/pipelines/classical/retriever.ts` (real `Pipeline` impl): on first call, lazy-loads vectors + manifest; if missing, returns `PipelineResult` with `answer.kind: "absent"`, `reason: "no_corpus_ingested"`, empty `chunks` (FR-026); otherwise embeds the query (T043), runs top-k (T046), records `timings.retrievalMs`, populates `model.embedding` from manifest.
- [ ] T048 [US3] Implement graph store + retriever in `apps/server/src/pipelines/graph/graph-store.ts` and `apps/server/src/pipelines/graph/retriever.ts`: graph-store loads `graph.json` once into memory; retriever performs case-insensitive substring match of query tokens against node labels, expands to a 1-hop subgraph, renders `subgraphMermaid` as `graph TD` from the matched nodes/edges (Decision 9), returns the populated `RetrievedContextGraph`; surfaces `no_corpus_ingested` when manifest absent (FR-026).
- [ ] T049 [US3] Implement idempotent ingest orchestrator in `apps/server/src/ingest/ingest.ts`: parses `--corpus <path>` flag (falling back to `CORPUS_PATH` env, then `corpus/sample`), loads documents (T045), chunks (T042) + embeds (T043) → writes `data/indexes/classical/vectors.jsonl` and `manifest.json`; extracts (T044) → writes `data/indexes/graph/graph.json` and `manifest.json`. Writes go to `<file>.tmp` then atomic rename so re-runs are idempotent (FR-025). Both manifests record corpus path, counts, model/strategy id, and `buildStartedAt`/`buildCompletedAt` (FR-029).
- [ ] T050 [US3] Add ingest CLI entry `apps/server/src/ingest/cli.ts` (invokes T049, prints a one-line summary to stdout) and wire `"ingest": "tsx apps/server/src/ingest/cli.ts"` script in root `package.json` (FR-023, FR-024).
- [ ] T051 [US3] Add `GET /corpus-status` route in `apps/server/src/http/routes/corpus-status.ts` composing the `CorpusStatus` view from the two manifests (returns `ingested: false`, `classical: null`, `graph: null` when manifests missing; `llmConfigured` is `false` for now — flipped in US4) per `contracts/http-api.md`.
- [ ] T052 [US3] Replace stub wiring in `apps/server/src/http/routes/query.ts` (from T023): import classical retriever from T047 and graph retriever from T048 instead of the stubs in T021/T022. Stubs may remain in-tree for tests but are no longer wired into the live route.
- [ ] T053 [US3] Update `apps/web/src/components/PipelinePanel.tsx` to render the `no_corpus_ingested` answer state (when `answer.kind === "absent"` and `reason === "no_corpus_ingested"`) with the labeled "no corpus ingested — run the ingest command" string per FR-026, in addition to the existing `no_llm_configured` label.
- [ ] T054 [P] [US3] Implement MCP tool `apps/server/src/mcp/tools/retrieve-classical.ts` (input: `{ query: string }`, calls the same retriever as T047, returns the same `RetrievedContextClassical` payload per FR-019).
- [ ] T055 [P] [US3] Implement MCP tool `apps/server/src/mcp/tools/retrieve-graph.ts` (delegates to T048).
- [ ] T056 [P] [US3] Implement MCP tool `apps/server/src/mcp/tools/compare.ts` (invokes `runBothPipelines` from T020 and returns the exact same payload shape as `POST /query` per FR-019).
- [ ] T057 [P] [US3] Implement MCP tool `apps/server/src/mcp/tools/list-sample-queries.ts` reading the same JSON file as T017/T018.
- [ ] T058 [P] [US3] Implement MCP tool `apps/server/src/mcp/tools/corpus-status.ts` returning the same payload as T051.
- [ ] T059 [US3] Implement `apps/server/src/mcp/server.ts` using `@modelcontextprotocol/sdk` to register the five tools from T054–T058 and expose them over both stdio (default) and HTTP transport on `MCP_HTTP_PORT` (default 5175) per plan.md Decision 4. No mutating tools registered (FR-030).
- [ ] T060 [US3] Update `apps/server/src/index.ts` (from T016) to boot the HTTP server (T024) AND the MCP HTTP transport (T059) in the same Node process; add a separate `apps/server/src/mcp/stdio-entry.ts` for the stdio mode invoked by AI tools, plus root `package.json` script `"mcp": "tsx apps/server/src/mcp/stdio-entry.ts"`.
- [ ] T061 [US3] Update `README.md` with the Ingest section, the MCP-connect section (including the `pnpm.cmd` Windows variant per `quickstart.md`), and the Troubleshooting bullets for "no corpus ingested" and port conflicts.

**Checkpoint**: Zero-env-var flow works end-to-end. UI and MCP return consistent retrieval (FR-019). Canonical and MCP tests pass.

---

## Phase 6: User Story 4 - Configure the demo without editing code (Priority: P3)

**Goal**: Optional env-var configuration via `.env` (FR-010, FR-013), fail-fast on malformed values, and the optional Ollama-runtime upgrade for embeddings + entity extraction + answer generation (FR-021, FR-028).

**Independent Test**: Copy `.env.example` to `.env`, set `OLLAMA_BASE_URL` + `OLLAMA_EMBED_MODEL` + `OLLAMA_LLM_MODEL` against a local Ollama install, run `pnpm ingest && pnpm dev`, submit a query, and observe both panels showing a generated answer alongside retrieved context. Set `OLLAMA_BASE_URL` to a syntactically invalid value and observe a clear "malformed `OLLAMA_BASE_URL`" startup error.

### Tests for User Story 4 ⚠️

- [ ] T062 [P] [US4] Author config-loader fail-fast test in `apps/server/tests/config.test.ts` asserting that an unparseable `OLLAMA_BASE_URL` causes the loader to throw with a message that names the variable (per plan.md Decision 11 / FR-010 edge case).

### Implementation for User Story 4

- [ ] T063 [P] [US4] Define the env zod schema in `apps/server/src/config/schema.ts` (all entries optional, with documented defaults: `PORT=5174`, `WEB_PORT=5173`, `MCP_HTTP_PORT=5175`, `CORPUS_PATH` optional path, `OLLAMA_BASE_URL` optional URL, `OLLAMA_EMBED_MODEL` optional string, `OLLAMA_LLM_MODEL` optional string).
- [ ] T064 [US4] Implement `apps/server/src/config/load.ts` calling `schema.parse(process.env)` on first import, throwing a human-readable error naming the offending variable on failure; exported singleton `config` consumed by `index.ts` and all routes.
- [ ] T065 [P] [US4] Add `.env.example` at repo root listing every variable from T063 with safe placeholder values and a one-line comment per variable (FR-013).
- [ ] T066 [P] [US4] Implement `apps/server/src/llm/ollama-client.ts` (typed wrappers over `POST /api/embeddings` and `POST /api/generate` against `OLLAMA_BASE_URL`, no credentials in logs per T015).
- [ ] T067 [US4] Implement `apps/server/src/pipelines/classical/embedder-ollama.ts` and switch `apps/server/src/pipelines/classical/embedder.ts` (T043) into a factory that selects the Ollama path when `config.OLLAMA_BASE_URL && config.OLLAMA_EMBED_MODEL` are set, otherwise the Xenova default; record the chosen `modelId` in the classical manifest (FR-028, FR-029).
- [ ] T068 [US4] Implement `apps/server/src/pipelines/graph/extractor-llm.ts` (Ollama-driven entity/relation extraction returning the same `{ nodes, edges, mentions }` shape) and update the ingest orchestrator (T049) to select it when `config.OLLAMA_BASE_URL && config.OLLAMA_LLM_MODEL` are set; record `extractionStrategy: "llm_based"` + `extractionModel` in the graph manifest (FR-028, FR-029).
- [ ] T069 [US4] Implement `apps/server/src/pipelines/answer/generate.ts` that, when `config.OLLAMA_BASE_URL && config.OLLAMA_LLM_MODEL` are set, takes a query + a `RetrievedContext` and produces `answer = { kind: "generated", text }` via Ollama; otherwise returns `answer = { kind: "absent", reason: "no_llm_configured" }`. Wire it into both retrievers (T047, T048) so each `PipelineResult.answer` and `timings.answerMs` are populated symmetrically (FR-021, FR-015).
- [ ] T070 [US4] Update `apps/server/src/http/routes/corpus-status.ts` (T051) to set `llmConfigured: Boolean(config.OLLAMA_BASE_URL && config.OLLAMA_LLM_MODEL)`.
- [ ] T071 [P] [US4] Add a cross-platform `scripts/setup-env.mjs` Node script that copies `.env.example` to `.env` only if `.env` does not yet exist (referenced by the `quickstart.md` `pnpm setup:env` command) and wire it as the `setup:env` script in root `package.json`.

**Checkpoint**: All four user stories independently demonstrable. With Ollama set, both panels show generated answers (FR-021); without it, the retrieval-only flow from US3 still works (FR-009).

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T072 [P] Expand `README.md` with the full quickstart mirror of `specs/001-app-foundation/quickstart.md` (Prerequisites, Install, Ingest with cross-OS env-var syntax, Run, MCP connect with macOS/Linux + Windows JSON snippets, Optional Ollama, Interpreting output, Troubleshooting) — single command flow per FR-001/FR-011.
- [ ] T073 [P] Run `pnpm install` once at repo root to generate `pnpm-lock.yaml` and commit it (FR-012).
- [ ] T074 Walk through `specs/001-app-foundation/quickstart.md` end-to-end on the developer machine and tick each "Verifying the foundation slice" step; capture any drift as follow-up issues.
- [ ] T075 [P] Verify cross-platform script hygiene: confirm no documented command uses Unix-only constructs (`&` backgrounding, leading env-var prefix, `cp`); confirm `concurrently` is used in `dev`, the Node script is used in `setup:env`, and the README Windows snippets are exercised at least once in a Windows shell or WSL.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup. Blocks every user story.
- **US1 (Phase 3, P1)**: Depends on Foundational. The MVP.
- **US2 (Phase 4, P2)**: Depends on Foundational + the `PipelinePanel.tsx` from T029. Does not depend on US3.
- **US3 (Phase 5, P2)**: Depends on Foundational. Replaces the stub wiring inside `POST /query` (T023→T052) and reuses (does not modify) the panel UI from US1/US2.
- **US4 (Phase 6, P3)**: Depends on Foundational + US3 (Ollama paths upgrade ingest + retrievers that exist in US3).
- **Polish (Phase 7)**: After whichever user stories are in scope for the release.

### User Story Independence

- **US1** is independently testable with zero other stories complete (stubs only).
- **US2** is independently testable on top of US1 stubs — no need for real retrieval to verify the details affordance and static subgraph render.
- **US3** is independently testable: ingest + retrieve + MCP can be exercised without US2's details expansion (the panel still renders the collapsed summary from US1).
- **US4** is independently testable once US3 is in (Ollama upgrades a working retrieval-only flow).

### Within Each User Story

- Tests (T039, T040 for US3; T062 for US4) are written before their corresponding implementation tasks and MUST FAIL before being made to pass.
- Models / schemas before services; services before routes/UI; routes/UI before integration wiring.

### Parallel Opportunities

- **Phase 1**: T003–T007 in parallel after T002.
- **Phase 2**: T009–T012 in parallel; T014–T015 in parallel after T013.
- **Phase 3 (US1)**: T017–T019 in parallel; T021–T022 in parallel after T020; T025–T029 in parallel.
- **Phase 4 (US2)**: T034–T036 in parallel; T037 integrates them; T038 is independent and can run in parallel with T034–T036.
- **Phase 5 (US3)**: T039–T040 in parallel; T041–T045 in parallel; T054–T058 in parallel after their underlying retrievers (T047/T048) and sample-query/status sources (T017, T051) exist.
- **Phase 6 (US4)**: T063 and T065 in parallel; T066 in parallel with T063/T065; T067/T068/T069 sequential (each depends on T066 and on US3's pipelines).

---

## Parallel Example: User Story 1

```bash
# After T020 (pipeline contract) lands, run T021 and T022 in parallel:
Task: "Implement stub classical pipeline in apps/server/src/pipelines/classical/stub.ts"
Task: "Implement stub graph pipeline in apps/server/src/pipelines/graph/stub.ts"

# Frontend components for US1 are all independent files:
Task: "Implement apps/web/src/components/QueryInput.tsx"
Task: "Implement apps/web/src/components/SampleQueries.tsx"
Task: "Implement apps/web/src/components/PipelinePanel.tsx"
Task: "Implement apps/web/src/api/client.ts"
```

## Parallel Example: User Story 3

```bash
# Tests first (will fail until pipelines land):
Task: "Author apps/server/tests/pipelines.canonical.test.ts"
Task: "Author apps/server/tests/mcp.tools.test.ts"

# Then independent foundation pieces for real retrieval:
Task: "Add bundled corpus under corpus/sample/"
Task: "Implement apps/server/src/pipelines/classical/chunker.ts"
Task: "Implement apps/server/src/pipelines/classical/embedder.ts"
Task: "Implement apps/server/src/pipelines/graph/extractor-deterministic.ts"
Task: "Implement apps/server/src/ingest/document-loader.ts"

# After retrievers land, MCP tool files are mutually independent:
Task: "Implement apps/server/src/mcp/tools/retrieve-classical.ts"
Task: "Implement apps/server/src/mcp/tools/retrieve-graph.ts"
Task: "Implement apps/server/src/mcp/tools/compare.ts"
Task: "Implement apps/server/src/mcp/tools/list-sample-queries.ts"
Task: "Implement apps/server/src/mcp/tools/corpus-status.ts"
```

---

## Implementation Strategy

### MVP First (US1 only)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational).
2. Complete Phase 3 (US1). The result is a runnable side-by-side demo against stubs — satisfies US1's Independent Test and SC-001.
3. **STOP, validate, demo.**

### Incremental Delivery

1. MVP = Setup + Foundational + US1. Demo.
2. Add US2 (details + subgraph diagram) on top of US1 stubs. Demo.
3. Add US3 (real retrieval + ingest + MCP). Now SC-007, SC-008, SC-009, SC-010 are demonstrable. Demo.
4. Add US4 (env config + Ollama-driven generated answers). Demo full flow.
5. Polish.

### Suggested MVP Scope

User Story 1 only — minimum viable side-by-side demo with stubbed responses. All other stories layer on without breaking US1.

---

## Notes

- `[P]` tasks touch different files and have no dependency on incomplete tasks; safe to parallelize within their phase.
- `[Story]` labels appear only in Phases 3–6 (per the workflow's checklist rules).
- Tests in US3 and US4 are limited to what `plan.md` Decision 12 (and the Constitution) authorize: canonical-query non-empty retrieval, MCP tool-list smoke, config fail-fast. Do NOT broaden the test surface beyond this.
- Every task lists a concrete file path so it is immediately executable.
- The `POST /query` route is created in T023 (against stubs) and re-wired in T052 (against real retrievers) — this is the only "edit the same file twice" sequence and is intentional to keep US1 independently shippable.
