# Model Context Protocol (MCP)

The Model Context Protocol (MCP) is a standard that connects AI systems with external tools and data sources.

## Overview

MCP enables AI assistants (such as Claude, Cursor, and Windsurf) to call tools registered by an MCP server. The server advertises its tools via a listing endpoint; the client selects and invokes them.

## Transport Options

- **stdio**: The MCP server reads from stdin and writes to stdout. Supported by most local AI tool clients.
- **HTTP**: The MCP server exposes an HTTP endpoint. Useful for remote or web-based clients.

## Tool Schema

Each MCP tool has:
- A name (stable identifier used for invocation).
- A description (human-readable explanation).
- An input schema (JSON Schema defining accepted parameters).

## Read-Only Tools in This Demo

This demo exposes five read-only MCP tools:
- `retrieve_classical(query)`: Returns classical RAG retrieved context.
- `retrieve_graph(query)`: Returns graph RAG retrieved context.
- `compare(query)`: Returns both pipelines' results side-by-side.
- `list_sample_queries()`: Returns the bundled sample query list.
- `corpus_status()`: Returns ingestion status and manifest details.

No mutating tools are exposed; ingestion is CLI-only.
