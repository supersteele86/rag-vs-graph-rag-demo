# RAG vs Graph RAG Demo

A side-by-side comparison of classical Retrieval-Augmented Generation (RAG) and Graph RAG, running fully locally with no API keys and no Docker required.

## Prerequisites

- Node.js 20 LTS
- pnpm 9.x (`corepack enable && corepack prepare pnpm@latest --activate`)
- A modern browser (Chrome, Firefox, Safari, Edge)
- Optional: [Ollama](https://ollama.com) for richer embeddings and LLM-driven answers

## Install

```bash
git clone <repo-url> rag-vs-graph-rag-demo
cd rag-vs-graph-rag-demo
pnpm install
```

## Ingest

```bash
pnpm ingest
```

## Run

```bash
pnpm dev
```

Opens the web UI at **http://localhost:5173** and starts the API at **http://localhost:5174**.

## MCP

See the [quickstart](specs/001-app-foundation/quickstart.md) for MCP client configuration.

## Troubleshooting

- See [quickstart.md](specs/001-app-foundation/quickstart.md) for detailed troubleshooting steps.
