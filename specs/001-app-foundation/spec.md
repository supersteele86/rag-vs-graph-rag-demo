# Feature Specification: Application Foundation

**Feature Branch**: `001-app-foundation`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "we need a foundation for this rag vs graph rag demo repository. Let's do this with react, node, and whatever else is needed."

## Clarifications

### Session 2026-05-15

- Q: What is the required default posture for the foundation slice when no LLM provider is configured? → A: Both modes are equal first-class — startup detects whether an LLM is configured; if yes, full answers; if no, retrieval-only. Neither mode is treated as primary. The application MUST additionally expose a local MCP server so an evaluator can interact with both pipelines from their own development AI tool (e.g., Claude Desktop, Windsurf, Cursor) without the application itself holding any LLM credential.
- Q: What ingestion capability must the foundation slice deliver? → A: Real ingestion of a small bundled corpus. The repository ships a tiny sample corpus plus a documented ingest command that builds both the classical RAG index and the Graph RAG index from it. The corpus path MUST be overridable via configuration so an evaluator can point the same command at their own folder of documents.
- Q: How does the foundation slice perform embeddings (for classical RAG) and entity/relation extraction (for Graph RAG) when no API keys are configured? → A: Combination of bundled local models and an optional local model runtime. Default zero-config: a small embedding model runs in-process at ingest time, and a deterministic NLP-based extractor (e.g., noun-phrase + co-occurrence) builds the graph — no external services, no API keys, no Docker, no signups. Optionally, the operator MAY configure an endpoint for a locally running model runtime (e.g., Ollama or equivalent) via documented environment variables; when present, the application uses it for richer embeddings and/or LLM-based entity-relation extraction at ingest time, still without any cloud API key.
- Q: What is the minimum required MCP tool surface for this foundation slice? → A: Retrieval per pipeline plus a side-by-side compare tool plus read-only status — specifically: `retrieve_classical(query)`, `retrieve_graph(query)`, `compare(query)` (returns the same side-by-side payload the UI renders), `list_sample_queries()`, and `corpus_status()` (whether ingest has run, model/strategy used, document/node/edge counts). No mutating tools (ingest, delete, re-index) MUST be exposed via MCP in this slice; those remain CLI- and UI-driven.
- Q: What is the minimum presentation of Graph RAG evidence required in the side-by-side UI for this foundation slice? → A: Static node/edge list plus a small inline subgraph diagram. The Graph RAG panel MUST render the matched nodes and edges as a readable list AND a small static (non-interactive — no pan/zoom/hover) diagram of just the subgraph touched by the current query. A richer interactive visualization is explicitly deferred to a later feature.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Run the demo end-to-end from a fresh clone (Priority: P1)

A technical evaluator clones the repository, follows the quickstart, and within
a few minutes is able to open the demo in a browser, submit a sample query, and
see a side-by-side result placeholder for the classical RAG pipeline and the
Graph RAG pipeline against the same corpus.

**Why this priority**: The single purpose of this repository is to make the two
approaches comparable. Until a viewer can open the app and see both pipelines
responding to the same input on the same machine, the demo does not exist.
Every other story depends on this skeleton being runnable.

**Independent Test**: A reviewer who has never seen the repo can, by following
only the README, get the application running locally and submit a query that
returns a response from each of the two pipeline slots (even if the responses
are stubbed in this foundation slice).

**Acceptance Scenarios**:

1. **Given** a fresh clone of the repository and the prerequisites listed in
   the README, **When** the evaluator runs the documented start command,
   **Then** the web interface becomes reachable in their browser without
   additional manual steps.
2. **Given** the web interface is open, **When** the evaluator submits a
   sample query from the provided list, **Then** the interface displays a
   labeled result panel for the classical RAG pipeline and a labeled result
   panel for the Graph RAG pipeline, each populated from the backend.
3. **Given** the evaluator stops and restarts the application, **When** they
   submit the same query again, **Then** they receive a response from each
   pipeline slot without re-running setup steps.

---

### User Story 2 - Inspect what each pipeline did (Priority: P2)

For any query, the evaluator can expand the side-by-side view to see the
intermediate state surfaced by each pipeline: the retrieved context items used
by classical RAG and the retrieved nodes/edges (or equivalent traversal
evidence) used by Graph RAG, alongside the final answer.

**Why this priority**: Per the project's observability principle, the teaching
moment is in the intermediate state. The foundation must reserve and render
this surface area from day one so later features only have to fill it in.

**Independent Test**: After submitting a query, the evaluator can toggle a
"details" affordance on each pipeline panel and see structured fields for
retrieved context and final answer, even if the foundation slice populates
these with stub data.

**Acceptance Scenarios**:

1. **Given** a completed query, **When** the evaluator opens the details view
   on the classical RAG panel, **Then** they see the retrieved context items
   and the final answer in distinct, labeled fields.
2. **Given** a completed query, **When** the evaluator opens the details view
   on the Graph RAG panel, **Then** they see the retrieval/traversal evidence
   and the final answer in distinct, labeled fields.

---

### User Story 3 - Run the demo without an LLM provider or API key (Priority: P2)

A first-time evaluator clones the repository, starts the application without
configuring any LLM provider or API key, ingests the bundled corpus, submits a
query, and sees the side-by-side retrieved context from both pipelines. They
can then connect their own development AI tool (e.g., Claude Desktop,
Windsurf, Cursor) to the application's local MCP server and ask their AI tool
to reason over those retrieval results — without the application itself
holding any LLM credential.

**Why this priority**: Zero-credential operation is required so anyone can
clone and run the demo offline, and so the application never has to hold
third-party API keys. The local MCP server is the supported channel for AI
interaction, keeping LLM access in the evaluator's existing AI tool.

**Independent Test**: From a fresh clone, with **no** environment variables
set, the evaluator starts the app, ingests the bundled corpus, submits a
sample query, and sees retrieved context for both pipelines. Separately, an
MCP-compatible AI tool can connect to the application's local MCP endpoint
and invoke retrieval against either pipeline.

**Acceptance Scenarios**:

1. **Given** a fresh clone with no LLM provider configured, **When** the
   evaluator starts the app and submits a sample query, **Then** both
   pipeline panels render retrieved context and a clearly labeled "no LLM
   configured — retrieval only" state for the answer field.
2. **Given** the application is running, **When** the evaluator connects an
   MCP-compatible AI tool to the application's local MCP endpoint, **Then**
   the AI tool can list and invoke retrieval tools for both the classical
   RAG and Graph RAG pipelines.
3. **Given** the evaluator later sets an LLM provider via environment
   variables and restarts the application, **When** they submit the same
   query, **Then** both pipeline panels render a full generated answer in
   addition to the retrieved context.

---

### User Story 4 - Configure the demo without editing code (Priority: P3)

An evaluator who wants the application itself to generate answers can point
the demo at their own LLM provider via environment variables documented in
the quickstart, without modifying source files. The same mechanism is used
for any backend service endpoints.

**Why this priority**: Reproducibility (Principle III) requires that any
optional configuration be supplied through documented variables. This is
secondary to zero-credential operation (User Story 3).

**Independent Test**: An evaluator copies the documented example environment
file, fills in their own values, starts the app, and observes the application
using those values (e.g., the configured provider appears in the response or
log line for each pipeline).

**Acceptance Scenarios**:

1. **Given** a documented example environment file, **When** the evaluator
   copies it and provides their own values, **Then** the application starts
   successfully using those values.
2. **Given** an optional configuration value is malformed (not missing),
   **When** the application starts, **Then** the evaluator sees a clear
   human-readable message identifying which value is invalid and where to
   set it.

---

### Edge Cases

- The evaluator submits an empty query: the interface MUST reject it with a
  visible message and MUST NOT call either pipeline.
- One pipeline errors while the other succeeds: the interface MUST display the
  successful result and a clearly labeled error state on the failing panel,
  preserving the side-by-side comparison.
- No LLM provider is configured at startup: the application MUST start
  successfully in retrieval-only mode, the UI MUST label the answer field
  on both panels as "no LLM configured — retrieval only," and the local
  MCP server MUST still be reachable.
- An optional configuration value is present but malformed (e.g., an
  unparseable URL): the application MUST fail fast with a message naming
  the offending variable, rather than starting in a half-broken state.
- An MCP client connects but the corpus has not yet been ingested: the MCP
  server MUST advertise its tools and, when invoked, return a clearly
  labeled "no corpus ingested" result rather than an empty success.
- The same query is submitted twice in quick succession: the interface MUST
  remain responsive and MUST NOT corrupt the side-by-side display.
- The corpus is empty or has not yet been ingested: each pipeline panel MUST
  state that no corpus is available rather than returning a confusing empty
  answer.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository MUST ship a single application that an evaluator
  can start with one documented command on a laptop.
- **FR-002**: The application MUST expose a web-based user interface accessible
  in a standard modern browser on the evaluator's machine.
- **FR-003**: The user interface MUST provide a single input affordance where
  an evaluator can submit a natural-language query.
- **FR-004**: For every submitted query, the user interface MUST display two
  result panels side by side, one labeled for the classical RAG pipeline and
  one labeled for the Graph RAG pipeline.
- **FR-005**: The application MUST route each submitted query to a backend
  service that, in turn, invokes both pipelines against the same shared
  corpus and the same query text.
- **FR-006**: Each pipeline's response surface MUST include, at minimum: the
  final answer (which MAY be absent and labeled "no LLM configured" when the
  application is running without an LLM provider), the retrieved context
  (chunks for classical RAG; nodes/edges or equivalent for Graph RAG), and
  any error state.
- **FR-007**: The user interface MUST allow the evaluator to expand each
  result panel to view the intermediate state listed in FR-006.
- **FR-031**: The Graph RAG result panel MUST render the matched nodes
  and edges as a readable list AND as a small static (non-interactive)
  inline diagram of just the subgraph touched by the current query.
  Interactive features (pan, zoom, hover, node selection) are out of
  scope for this foundation slice and are explicitly deferred.
- **FR-008**: The application MUST ship a small set of pre-defined sample
  queries that the evaluator can select with one click to seed the input.
- **FR-009**: The application MUST start successfully and serve queries
  with zero environment variables set, operating in retrieval-only mode in
  which the answer field on both pipeline panels is labeled "no LLM
  configured" and the retrieved-context field is fully populated.
- **FR-010**: The application MUST read all optional environment-specific
  values (LLM provider credentials, model identifiers, backend endpoints)
  from environment variables documented in the quickstart, and MUST treat
  every such value as optional with a documented default behavior.
- **FR-011**: The repository MUST include a top-level README with a quickstart
  that covers prerequisites, configuration, starting the app, submitting a
  query, and interpreting the side-by-side output.
- **FR-012**: The repository MUST pin dependency versions via a lockfile (or
  equivalent) so that a fresh clone resolves to the same dependency graph.
- **FR-013**: The repository MUST include an example environment file listing
  every variable the application reads, with safe placeholder values and a
  comment describing each.
- **FR-014**: The application MUST emit human-readable logs to standard
  output for each query, including which pipeline produced which response and
  any error states; secrets MUST NOT appear in logs.
- **FR-015**: The application MUST treat the two pipelines symmetrically:
  any capability added to one pipeline's response surface MUST be representable
  in the other's, even if stubbed.
- **FR-016**: The application MUST validate that a submitted query is
  non-empty before dispatching it to either pipeline.
- **FR-017**: The foundation slice MUST ship real retrieval implementations
  for both pipelines — classical RAG retrieving over the ingested corpus and
  Graph RAG retrieving over an ingested graph built from the same corpus.
  Answer generation MAY remain stubbed/disabled when no LLM provider is
  configured (see FR-009).
- **FR-022**: The repository MUST bundle a small sample corpus (committed
  to the repository) that is sufficient to demonstrate distinguishable
  behavior between the two pipelines on the bundled sample queries.
- **FR-023**: The repository MUST provide a single documented ingest command
  that, when invoked, builds both the classical RAG index and the Graph RAG
  index from the bundled corpus, and persists those indexes locally so the
  application can load them on startup without re-ingesting.
- **FR-024**: The ingest command MUST accept a corpus path override (e.g.,
  via a flag or environment variable) so an evaluator can re-ingest from
  their own folder of documents without modifying source files.
- **FR-025**: The ingest command MUST be idempotent: running it twice on
  the same corpus produces the same indexes and does not leave the
  application in a partially-ingested state.
- **FR-026**: If the application starts before ingest has been run, the
  web UI and MCP server MUST start successfully and MUST surface a clearly
  labeled "no corpus ingested — run the ingest command" state on both
  pipeline result panels and on MCP tool responses.
- **FR-027**: With no environment variables set, the ingest command MUST
  complete using only assets bundled with the repository — a small
  in-process embedding model for the classical pipeline, and a
  deterministic NLP-based extractor (e.g., noun-phrase plus co-occurrence)
  for the graph pipeline. It MUST NOT require any external network call,
  Docker container, or API key.
- **FR-028**: The application MUST optionally accept, via documented
  environment variables, an endpoint for a locally running model runtime
  (e.g., Ollama or equivalent) and, when configured, MUST use that runtime
  for embeddings and/or LLM-based entity-relation extraction during
  ingest, in place of the bundled defaults. No cloud API key MUST be
  required for this path.
- **FR-029**: The ingest output MUST record which embedding model and
  which extraction strategy were used (bundled local model vs. local
  model runtime; deterministic vs. LLM-based extractor), and the
  application MUST surface this metadata in logs and in the UI's details
  view so an evaluator can see *why* the two pipelines retrieved what
  they retrieved.
- **FR-018**: The application MUST expose a local MCP (Model Context
  Protocol) server, reachable on the evaluator's machine, that advertises
  the following tools to MCP-compatible AI clients (e.g., Claude Desktop,
  Windsurf, Cursor):
  - `retrieve_classical(query)` — retrieved context from the classical
    RAG pipeline for the given query.
  - `retrieve_graph(query)` — retrieved context/traversal evidence from
    the Graph RAG pipeline for the given query.
  - `compare(query)` — both pipelines' results in a single side-by-side
    payload, structurally equivalent to what the web UI renders.
  - `list_sample_queries()` — the same curated set surfaced in the UI
    (FR-008).
  - `corpus_status()` — whether ingest has run, the model and extraction
    strategy used (FR-029), and document/node/edge counts.
- **FR-030**: The MCP server MUST NOT expose any mutating tool (ingest,
  delete, re-index, configuration change) in this foundation slice; such
  operations remain CLI- and UI-driven only.
- **FR-019**: The MCP server MUST operate against the same shared corpus
  and pipeline implementations as the web user interface, so results
  invoked via MCP and results displayed in the UI for the same query are
  consistent.
- **FR-020**: The application MUST NOT require any third-party API key in
  order for either the web UI or the MCP server to start; AI generation is
  delegated to the evaluator's own AI tool (via MCP) or, optionally, to a
  configured LLM provider.
- **FR-021**: When an LLM provider IS configured, the application MUST
  produce a generated answer in both pipeline panels in addition to the
  retrieved context, while continuing to expose the MCP server.

### Key Entities *(include if feature involves data)*

- **Query**: A single user-submitted natural-language question. Attributes:
  the query text, a submission timestamp, and a generated identifier used to
  correlate the two pipeline responses.
- **PipelineResult**: The structured output of one pipeline for one query.
  Attributes: pipeline label (classical RAG vs Graph RAG), final answer,
  retrieved context (chunks or graph evidence), error state if any, and the
  identifier of the originating Query.
- **Corpus**: The shared body of source material that both pipelines retrieve
  against. Attributes: a file-system path (defaulting to the bundled sample
  corpus path, overridable via configuration) and a count of ingested
  documents. The corpus is the single shared input from which both indexes
  are derived.
- **ClassicalIndex**: The persisted artifact produced by ingesting the
  Corpus for the classical RAG pipeline (chunked text with vector
  embeddings). Attributes: source corpus path, document count, embedding
  model identifier (bundled local model or configured local runtime
  endpoint), and a build timestamp.
- **GraphIndex**: The persisted artifact produced by ingesting the Corpus
  for the Graph RAG pipeline (entities, relationships, and any embeddings
  needed for traversal-based retrieval). Attributes: source corpus path,
  node count, edge count, extraction strategy identifier (deterministic
  NLP-based vs. LLM-based via configured local runtime), and a build
  timestamp.
- **Sample Query**: A curated, pre-defined query string surfaced in the UI to
  give first-time evaluators a one-click way to exercise the demo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time evaluator can go from a fresh clone to seeing a
  side-by-side response for a sample query in under 15 minutes, following
  only the README.
- **SC-002**: 100% of submitted queries return a populated response in both
  pipeline panels (answer field present, retrieved-context field present,
  or a clearly labeled error state) — never a blank panel.
- **SC-003**: Submitting a sample query and seeing both panels render their
  result completes in under 10 seconds on a typical developer laptop when the
  pipelines are running in their stub configuration.
- **SC-004**: Starting the application with zero environment variables set
  succeeds within 10 seconds, the web UI is reachable, the local MCP server
  is reachable, and submitting a sample query produces retrieved context on
  both pipeline panels with a clearly labeled "no LLM configured" answer
  state.
- **SC-007**: An MCP-compatible AI tool can discover and successfully
  invoke at least one retrieval tool for each pipeline (classical RAG and
  Graph RAG) within 1 minute of the operator following the documented MCP
  connection steps, without supplying any API key to the application.
- **SC-005**: A reviewer reading the side-by-side output can, without help,
  state in one sentence what each pipeline retrieved and what each pipeline
  answered — measured via informal walk-through with at least two reviewers
  who have not seen the repository before.
- **SC-006**: A second evaluator on a different machine can reproduce
  SC-001's flow using the same README and example configuration file,
  without contacting the original author.
- **SC-008**: Running the documented ingest command on the bundled sample
  corpus on a typical developer laptop completes in under 5 minutes and
  produces persisted indexes that the application loads on its next start
  without re-ingesting.
- **SC-009**: After ingest, at least one bundled sample query returns
  distinguishably different retrieved context from the two pipelines (i.e.,
  the comparison surface is non-trivial), verifiable by visual inspection
  of the side-by-side output.
- **SC-010**: From a fresh clone on a machine with no API keys, no Docker,
  and no third-party services installed, the documented install + ingest
  + start sequence completes successfully and produces side-by-side
  retrieval results on the bundled corpus.

## Assumptions

- The repository targets a TypeScript runtime on both client and server, in
  line with the constitution's "Python or TypeScript runtime" allowance and
  the user's stated preference for "react, node, and whatever else is
  needed."
- Both pipelines run inside the same backend process for this foundation
  slice; splitting them into separate services is deferred until a later
  feature demonstrates the need (Principle II: Demo-Scale Simplicity).
- The foundation slice ships real retrieval implementations for both
  pipelines plus an ingest command. Answer generation MAY be a stub when no
  LLM provider is configured. The response surface is finalized here so
  later features can swap retrieval backends without touching the API.
- A small sample corpus is committed to the repository and is the default
  ingestion target. Evaluators can override the corpus path to ingest their
  own documents.
- A small embedding model (small enough to ship via the package manager or
  to be downloaded once on first install and cached locally) is the
  default for classical RAG ingest. The deterministic NLP-based extractor
  (e.g., noun-phrase plus co-occurrence) is the default for the graph
  pipeline. An optional, evaluator-supplied local model runtime endpoint
  upgrades both at ingest time without introducing any cloud API key.
- The demo runs on a single developer laptop. Outbound internet access is
  NOT required for the application itself; any LLM access happens either
  (a) inside the evaluator's own AI tool that connects to the local MCP
  server, or (b) via an optional, evaluator-supplied LLM provider.
- Authentication, multi-user support, and deployment beyond `localhost` are
  out of scope for this feature, consistent with the constitution's Demo
  Scope Constraints.
- A single browser tab per evaluator is the supported usage pattern;
  concurrent multi-tab usage is not a requirement of this slice.
