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

## Optional: Ollama (richer embeddings + answer generation)

By default the demo runs fully offline using a bundled embedding model and produces retrieval-only results (no generated answers). To enable Ollama:

1. [Install Ollama](https://ollama.com) and pull the models you want:

   ```bash
   ollama pull nomic-embed-text
   ollama pull llama3.1:8b
   ```

2. Copy the example env file and edit it:

   ```bash
   pnpm setup:env          # creates .env from .env.example
   ```

   Then open `.env` and uncomment / set:

   ```
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_EMBED_MODEL=nomic-embed-text
   OLLAMA_LLM_MODEL=llama3.1:8b
   ```

3. Re-run ingest so embeddings are built with the Ollama model:

   ```bash
   pnpm ingest
   ```

4. Start the demo as normal:

   ```bash
   pnpm dev
   ```

The corpus status banner in the UI will confirm the active embedding model and whether an LLM is configured.

## MCP

See the [quickstart](specs/001-app-foundation/quickstart.md) for MCP client configuration.

## Troubleshooting

- See [quickstart.md](specs/001-app-foundation/quickstart.md) for detailed troubleshooting steps.
