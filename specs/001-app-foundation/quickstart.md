# Quickstart: Application Foundation

Reproduces SC-001 / SC-004 / SC-010 from the spec: from a fresh clone, with
no API keys and no Docker, get the side-by-side demo running and an MCP
client connected, in under 15 minutes.

## Prerequisites

- macOS, Linux, or **Windows 10/11** (x64 or ARM64) developer laptop.
  On Windows, use **Windows Terminal** with PowerShell 5.1+ or
  PowerShell 7+ (recommended). `cmd.exe` works for the documented
  commands too.
- Node.js **20 LTS** (`node --version` → `v20.x`).
- `pnpm` **9.x** (`corepack enable` then
  `corepack prepare pnpm@latest --activate`).
- A modern browser (Chrome / Firefox / Safari / Edge latest).
- Optional: [Ollama](https://ollama.com) installed locally (native
  installers exist for macOS, Linux, and Windows) if you want richer
  embeddings / LLM-driven extraction. Not required.

No Docker. No cloud API keys. No signups. No Visual Studio Build Tools
or Xcode Command Line Tools — every native dependency ships as a
prebuilt binary for all three OSes.

## Install

```bash
git clone <repo-url> rag-vs-graph-rag-demo
cd rag-vs-graph-rag-demo
pnpm install
```

`pnpm install` resolves against the committed `pnpm-lock.yaml` (FR-012) and
primes the local embedding-model cache used by the classical pipeline. No
environment variables are required at this point.

## Ingest the bundled corpus

```bash
pnpm ingest
```

This single command (FR-023) builds both indexes from `./corpus/sample/`,
persists them to `./data/indexes/`, and is idempotent (FR-025) — re-run it
freely. On a typical laptop it completes in under five minutes (SC-008).

To ingest your own folder of documents instead (FR-024), use the
`--corpus` flag (cross-platform, recommended):

```bash
pnpm ingest --corpus /absolute/path/to/your/docs
```

Or set `CORPUS_PATH` in your shell. The syntax differs per OS:

```bash
# macOS / Linux (bash, zsh)
CORPUS_PATH=/absolute/path/to/your/docs pnpm ingest
```

```powershell
# Windows PowerShell
$env:CORPUS_PATH = "C:\absolute\path\to\your\docs"; pnpm ingest
```

```bat
REM Windows cmd.exe
set CORPUS_PATH=C:\absolute\path\to\your\docs && pnpm ingest
```

After ingest, two manifests record exactly what was built:

- `data/indexes/classical/manifest.json`
- `data/indexes/graph/manifest.json`

Both list the embedding model and the extraction strategy used (FR-029).

## Run the demo

```bash
pnpm dev
```

This boots three things in one process:

- The web UI at **http://localhost:5173**
- The HTTP API at **http://localhost:5174**
- The MCP server on **stdio** (for AI tools) AND on **http://localhost:5175**

Open the UI, click any sample query, and you will see both pipeline panels
populate side-by-side. With no LLM configured, the answer field on each
panel is labeled "no LLM configured — retrieval only" (FR-009) and the
retrieved context is fully populated.

## Connect your AI tool over MCP (no API key needed)

Add the following to your AI tool's MCP configuration (the exact file path
depends on the tool — Claude Desktop, Windsurf, Cursor each document
theirs).

**macOS / Linux:**

```json
{
  "mcpServers": {
    "rag-vs-graph-rag-demo": {
      "command": "pnpm",
      "args": ["--silent", "mcp"],
      "cwd": "/absolute/path/to/rag-vs-graph-rag-demo"
    }
  }
}
```

**Windows** (note `pnpm.cmd` and escaped backslashes):

```json
{
  "mcpServers": {
    "rag-vs-graph-rag-demo": {
      "command": "pnpm.cmd",
      "args": ["--silent", "mcp"],
      "cwd": "C:\\absolute\\path\\to\\rag-vs-graph-rag-demo"
    }
  }
}
```

Restart your AI tool, then ask it to call `list_sample_queries` or
`compare("<your query>")`. The five advertised tools are:

- `retrieve_classical(query)`
- `retrieve_graph(query)`
- `compare(query)`
- `list_sample_queries()`
- `corpus_status()`

No mutating tools are exposed (FR-030); ingestion stays a CLI command.

## Optional: enable richer answers via a local model runtime

If you have Ollama running locally:

```bash
pnpm setup:env   # cross-platform: copies .env.example -> .env if missing
# then edit .env and set:
#   OLLAMA_BASE_URL=http://localhost:11434
#   OLLAMA_EMBED_MODEL=nomic-embed-text
#   OLLAMA_LLM_MODEL=llama3.1:8b
pnpm ingest      # rebuild indexes using the configured runtime
pnpm dev
```

With those variables set, both pipeline panels show a generated answer in
addition to retrieved context (FR-021). No cloud API key is involved.

## Interpreting the side-by-side output

Each pipeline panel renders the same three regions:

1. **Answer** — generated text, or a labeled "no LLM configured" /
   "no corpus ingested" / error state.
2. **Retrieved context** — classical: top-k chunks with similarity
   scores. Graph: matched nodes/edges as a list AND a small static inline
   diagram of the subgraph touched by this query (FR-031).
3. **Details** (toggle) — pipeline timings and which embedding model /
   extraction strategy produced this result (FR-029).

If a sample query produces visibly different retrieved context between the
two panels, you are seeing exactly the comparison this repository exists
to make.

## Troubleshooting

- **"no corpus ingested" on both panels** — run `pnpm ingest`.
- **App refuses to start with a "malformed `OLLAMA_BASE_URL`" message** —
  fix or unset the variable; the app fails fast on purpose (FR-010 edge
  case).
- **Port already in use** — set `PORT`, `WEB_PORT`, or `MCP_HTTP_PORT` in
  `.env`.
- **Windows: MCP client cannot find `pnpm`** — use `"command": "pnpm.cmd"`
  in the MCP config, not `"pnpm"`. Windows requires the `.cmd` shim
  extension for `npx`-style launchers.
- **Windows: `MAX_PATH` errors during install or model cache** — enable
  Long Paths in Windows (Group Policy: Computer Configuration →
  Administrative Templates → System → Filesystem → "Enable Win32 long
  paths"), or clone the repo to a short path such as `C:\dev\rgrd`.
- **Different ingest output on different machines** — confirm
  `.gitattributes` is in effect (`git check-attr eol corpus/sample/foo.md`
  should report `eol: lf`). CRLF endings on Windows would otherwise
  shift chunk byte offsets.

## Verifying the foundation slice

A reviewer can confirm this slice is delivered by:

1. `pnpm install && pnpm ingest && pnpm dev` — UI and MCP both reachable
   within 10 s on a typical laptop (SC-004).
2. Submitting a bundled sample query — both panels render retrieved
   context in under 10 s (SC-003), at least one query shows distinguishable
   retrieval between pipelines (SC-009).
3. Connecting an MCP client and invoking `compare("<query>")` — returns
   the same payload as the UI for that query (FR-019).
4. `pnpm test` — the canonical-query non-empty retrieval tests and the
   MCP tool-list test pass.
