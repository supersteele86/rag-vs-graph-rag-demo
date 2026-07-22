# Graph RAG

Graph RAG is an extension of classical Retrieval-Augmented Generation that uses a knowledge graph to structure and retrieve information.

## How Graph RAG Works

1. During ingestion, entities and relationships are extracted from the corpus using NLP techniques.
2. A knowledge graph is built where nodes represent entities and edges represent relationships.
3. At query time, the query is matched against the graph using entity recognition or embedding.
4. A subgraph relevant to the query is traversed and extracted.
5. The extracted subgraph (nodes, edges, mentions) is provided as structured context to the language model.

## Advantages over Classical RAG

- Captures multi-hop relationships that flat chunk retrieval misses.
- Provides transparent, traceable reasoning paths via graph edges.
- Naturally surfaces entity co-occurrence patterns across the corpus.

## Limitations

- Graph construction requires additional NLP processing at ingest time.
- Graph quality is bounded by the quality of entity and relation extraction.
- Queries about entities not in the graph yield sparse results.
