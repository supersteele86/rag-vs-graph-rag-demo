# Cosine Similarity and Vector Search

Cosine similarity is the standard metric for comparing vector embeddings in retrieval systems.

## Mathematical Definition

For two vectors A and B:

cos(θ) = (A · B) / (‖A‖ × ‖B‖)

This normalizes by magnitude, so only the direction (not the length) of the vectors is compared. A score of 1.0 means the vectors point in the same direction (maximum similarity); 0 means orthogonal; -1 means opposite.

## Why Cosine over Euclidean Distance?

Euclidean distance is sensitive to vector magnitude. Two documents with similar content but different lengths may produce embeddings of different magnitudes. Cosine similarity corrects for this.

## Top-k Retrieval

Given a query embedding, top-k retrieval finds the k corpus chunks with the highest cosine similarity to the query. The value of k is a hyperparameter that trades off precision (smaller k) and recall (larger k).

## Approximate Nearest Neighbor (ANN)

For large corpora, brute-force cosine search over all vectors is too slow. ANN algorithms (HNSW, IVF) sacrifice a small amount of accuracy for dramatic speedup. At demo scale with hundreds of chunks, brute force is fast enough.
