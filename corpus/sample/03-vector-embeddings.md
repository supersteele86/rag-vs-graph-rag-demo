# Vector Embeddings

Vector embeddings encode semantic meaning as dense numerical arrays, enabling similarity search across documents.

## What Is an Embedding?

An embedding is a fixed-length vector of floating-point numbers. Semantically similar texts produce vectors that are close together in the embedding space.

## Cosine Similarity

Cosine similarity is the most common metric for comparing vector embeddings. It measures the cosine of the angle between two vectors, returning a value between -1 and 1 where 1 means identical direction.

Formula: cos(θ) = (A · B) / (‖A‖ × ‖B‖)

## Popular Embedding Models

- **all-MiniLM-L6-v2**: A small, fast, and accurate model from Sentence Transformers. Produces 384-dimensional embeddings. Runs in-process with no API key.
- **nomic-embed-text**: A high-quality open embedding model that can be run locally via Ollama.
- **text-embedding-ada-002**: OpenAI's embedding model, requires an API key.

## Why Embeddings Matter for RAG

The quality of retrieved context depends directly on the embedding model's ability to represent semantic similarity. A query and a highly relevant document chunk will have high cosine similarity if the model is good.
