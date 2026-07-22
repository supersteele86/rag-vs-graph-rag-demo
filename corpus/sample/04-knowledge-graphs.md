# Knowledge Graphs

A knowledge graph is a structured representation of information using nodes (entities) and edges (relationships).

## Structure

- **Nodes**: Represent entities such as people, places, concepts, or objects.
- **Edges**: Represent relationships between entities (e.g., "uses", "extends", "is-a").
- **Mentions**: Track where in the source corpus an entity appeared.

## Graph Traversal

Graph traversal algorithms explore the graph to find connected nodes. Common algorithms include:

- **Breadth-First Search (BFS)**: Explores all neighbors at the current depth before moving deeper.
- **Depth-First Search (DFS)**: Explores as far as possible along each branch before backtracking.
- **1-hop expansion**: From matched nodes, expand one edge to retrieve direct neighbors.

## Co-occurrence Graphs

A co-occurrence graph connects entities that appear together within a sliding text window. Edges carry a weight proportional to how frequently the two entities co-occur. This is the approach used by Graph RAG's deterministic extractor.

## Applications

Knowledge graphs are used in search engines, recommendation systems, question answering, and scientific literature mining.
