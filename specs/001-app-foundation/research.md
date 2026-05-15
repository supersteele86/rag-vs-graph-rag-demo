# Phase 0 Research: Application Foundation

All Technical Context entries are resolved; no `NEEDS CLARIFICATION` remain
after the spec's Session 2026-05-15 clarifications. The decisions below
record the chosen tech and the alternatives evaluated.

## Decision 1 — Runtime & language

- **Decision**: TypeScript on Node.js 20 LTS for server + CLI + MCP; React +
  Vite + TypeScript for the web UI.
- **Rationale**: Spec assumptions explicitly target a TS runtime on both
  sides and the user requested "react, node, and whatever else is needed."
  Node 20 is current LTS, ships `fetch`, and is supported by every dep below.
  One language across server, CLI, MCP, and UI minimizes cognitive load
  (Principle II).
- **Alternatives considered**:
  - Python (FastAPI + React via Vite): rejected — would add a second runtime
    and a second package manager for negligible benefit at this scale.
  - Next.js full-stack: rejected — couples the UI and server lifecycles,
    complicates running an MCP server from the same process, and pulls in
    framework conventions out of proportion to a demo.

## Decision 2 — Monorepo layout

- **Decision**: `pnpm` workspaces with `apps/server`, `apps/web`,
  `packages/shared`.
- **Rationale**: `pnpm` is fast, deterministic, and produces a single
  `pnpm-lock.yaml` satisfying FR-012. Workspaces let the UI import the same
  zod-generated types the server validates against, eliminating drift in
  the side-by-side payload (Principle I).
- **Alternatives considered**:
  - npm workspaces: works, but slower installs and weaker hoisting controls.
  - Two separate repos: rejected — violates Principle II and breaks the
    shared-types guarantee.

## Decision 3 — HTTP framework

- **Decision**: Fastify.
- **Rationale**: Small, fast, first-class TypeScript, native schema
  validation via zod plugins, trivial to embed alongside the MCP server in
  one process. Logs to stdout by default (Principle IV / FR-014).
- **Alternatives considered**: Express (older logging story, no built-in
  schema validation); Hono (excellent but its sweet spot is edge runtimes
  we don't need here).

## Decision 4 — MCP server

- **Decision**: `@modelcontextprotocol/sdk` (official TypeScript SDK),
  running over stdio by default for local AI-tool clients (Claude Desktop,
  Windsurf, Cursor) and exposing the same registered tools via an HTTP
  transport on a documented port for clients that prefer HTTP.
- **Rationale**: The official SDK is the canonical way to advertise tools
  to MCP clients; it covers tool listing, schema, and invocation out of the
  box. stdio is the supported configuration for Claude Desktop and most
  IDE-embedded clients today.
- **Tools registered** (FR-018, FR-030): `retrieve_classical(query)`,
  `retrieve_graph(query)`, `compare(query)`, `list_sample_queries()`,
  `corpus_status()`. No mutating tools.
- **Alternatives considered**: Hand-rolling MCP framing — rejected; the SDK
  is small and tracks the spec.

## Decision 5 — Classical RAG embeddings (zero-config default)

- **Decision**: `@xenova/transformers` (Transformers.js) running the
  `Xenova/all-MiniLM-L6-v2` model in-process via ONNX Runtime.
- **Rationale**: Fully in-process, no Docker, no API key, MIT/Apache
  licenses, model ~25 MB, runs on CPU on a developer laptop in seconds for
  the bundled corpus. Satisfies FR-027 and SC-010. The model file is
  cached locally by the library after first download (one-time at install
  via `postinstall` or first ingest, recorded in the manifest per FR-029).
- **Alternatives considered**:
  - `@huggingface/transformers` (newer rename): same project family;
    `@xenova/transformers` is the established, well-documented package
    today — will revisit if upstream consolidates.
  - `fastembed`-style native binaries: heavier install and platform-
    specific binaries; rejected for portability.
  - Calling a hosted embeddings API: rejected — violates FR-020.

## Decision 6 — Vector store

- **Decision**: A flat in-memory array hydrated from `vectors.jsonl` on
  startup, with cosine-similarity top-k retrieval implemented directly.
- **Rationale**: The bundled corpus produces on the order of hundreds of
  chunks; brute-force cosine is microseconds and removes an entire
  dependency (Principle II). The same array is the canonical artifact, so
  there is no "index vs. truth" skew.
- **Alternatives considered**:
  - `hnswlib-node` or `faiss-node`: native bindings; adds platform-specific
    install pain unjustified at this scale.
  - SQLite + `sqlite-vec`: viable, but introduces a DB layer for no benefit
    on a single-laptop demo.

## Decision 7 — Graph RAG extractor (zero-config default)

- **Decision**: Deterministic noun-phrase + co-occurrence extractor built
  on `compromise` (NLP) — entities are noun phrases normalized by lemma;
  edges are weighted co-occurrence within a sliding sentence window.
  Persisted as JSON: `{ nodes: [...], edges: [...], mentions: [...] }`.
- **Rationale**: Fully deterministic, dependency-light, runs in milliseconds
  per document, requires zero credentials (FR-027). The resulting graph is
  understandable enough that an evaluator can trace why a query matched a
  given subgraph (Principle IV).
- **Alternatives considered**:
  - spaCy / Python NER subprocess: rejected — introduces a second runtime.
  - LLM-based extraction by default: rejected — violates FR-020 / FR-027.
  - `wink-nlp`: comparable quality; `compromise` was preferred for its
    smaller install footprint and simpler noun-phrase API.

## Decision 8 — Optional local model runtime (Ollama path)

- **Decision**: When `OLLAMA_BASE_URL` is set (and optionally
  `OLLAMA_EMBED_MODEL`, `OLLAMA_LLM_MODEL`), the ingest pipeline uses
  Ollama's HTTP API for embeddings and/or LLM-driven entity-relation
  extraction; the application also routes the final answer through that
  LLM at query time. Without those env vars, the bundled defaults are used.
- **Rationale**: Matches FR-028 and clarification Q3 exactly: still no cloud
  API key, still no Docker required (Ollama is a local install). Falls back
  cleanly to the zero-config path when the env vars are absent.
- **Alternatives considered**:
  - LM Studio / llama.cpp HTTP server: equivalent in shape; Ollama is the
    most widely documented today, and its API is small enough that swapping
    to another local runtime later is one adapter file.
  - Wiring this through the app's web UI as a settings screen: rejected —
    FR-010 mandates env-var configuration.

## Decision 9 — Graph subgraph rendering in the UI

- **Decision**: Render the subgraph touched by a query as (a) a readable
  list of matched nodes and edges, and (b) a small static Mermaid diagram
  (`graph TD`) generated server-side from the same node/edge list and
  rendered once on mount with `mermaid` — no pan, no zoom, no hover.
- **Rationale**: Directly satisfies FR-031 and the Session 2026-05-15
  clarification choice. Mermaid is widely understood and produces inline
  SVG that is trivial to embed and accessible.
- **Alternatives considered**: Cytoscape.js / vis-network — would deliver
  interactivity explicitly deferred by the spec; complexity unjustified.

## Decision 10 — Persistence format

- **Decision**: Plain JSON / JSONL on disk under `./data/indexes/`. Two
  manifests (`classical/manifest.json`, `graph/manifest.json`) capture the
  metadata required by FR-029. `./data/` is gitignored; the corpus is not.
- **Rationale**: Inspectable, diffable, zero-dependency. Idempotent writes
  (FR-025) are trivial: the ingest CLI writes to a temp file and renames.
- **Alternatives considered**: SQLite — adds a binary file harder to inspect
  during a demo walkthrough.

## Decision 11 — Configuration & failure mode

- **Decision**: A single zod schema in `apps/server/src/config` loads from
  `process.env`, applies defaults, and `parse()`s on boot. Any malformed
  optional value (e.g., an unparseable `OLLAMA_BASE_URL`) causes the
  process to exit non-zero with a message naming the variable.
- **Rationale**: Implements FR-010 and the edge case requiring fail-fast on
  malformed config.
- **Alternatives considered**: `dotenv`-only with ad-hoc checks — rejected;
  it tends to half-boot the app, which the spec forbids.

## Decision 12 — Testing posture

- **Decision**: `vitest`, scoped to (1) a canonical-query non-empty
  retrieval test per pipeline against the bundled corpus, (2) an MCP
  smoke test asserting the five required tools are advertised, (3) a
  config-loader test for the malformed-value fail-fast path.
- **Rationale**: Constitution explicitly limits tests to those protecting
  the comparison's integrity; these three do exactly that.
- **Alternatives considered**: Full E2E with Playwright — deferred; not
  required for the foundation slice.
