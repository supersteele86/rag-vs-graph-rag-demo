# Running Local Models with Ollama

Ollama is a tool for running large language models locally on your machine without cloud API keys.

## Installation

Ollama provides native installers for macOS, Linux, and Windows. After installation, the `ollama` CLI is available.

## Running a Model

```bash
ollama pull llama3.1:8b
ollama run llama3.1:8b "What is retrieval-augmented generation?"
```

## HTTP API

Ollama exposes a local HTTP API on port 11434 by default:

- `POST /api/embeddings`: Generate embeddings for a text string.
- `POST /api/generate`: Generate a completion for a prompt.

## Integration with This Demo

Setting `OLLAMA_BASE_URL=http://localhost:11434` in `.env` enables:
- Richer embeddings via `OLLAMA_EMBED_MODEL` (e.g., `nomic-embed-text`).
- LLM-driven entity extraction via `OLLAMA_LLM_MODEL`.
- Answer generation for both pipelines.

Without these environment variables, the demo runs fully offline using the bundled `all-MiniLM-L6-v2` model for embeddings and deterministic NLP for graph extraction.
