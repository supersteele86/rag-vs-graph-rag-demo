# Text Chunking Strategies

Chunking is the process of splitting documents into smaller segments for indexing and retrieval.

## Why Chunking Matters

Language models have a fixed context window. Chunking ensures that retrieved text fits within this limit while preserving enough context to be useful.

## Fixed-Size Chunking

The simplest strategy: split text every N characters or tokens. Common sizes are 256, 512, or 1024 tokens.

## Overlapping Windows

To avoid cutting off relevant context at chunk boundaries, chunks overlap by a fixed amount. For example, a 512-character chunk with 64-character overlap means each chunk shares 64 characters with the next.

Overlap preserves continuity across chunk boundaries and reduces retrieval misses caused by context splitting.

## Semantic Chunking

Instead of splitting by size, semantic chunking splits at sentence or paragraph boundaries. This preserves semantic units but results in variable-length chunks.

## Impact on Retrieval Quality

Chunk size and overlap directly affect retrieval quality:
- Too small: chunks lack context, scores are noisy.
- Too large: chunks cover too many topics, diluting relevance scores.
- Good overlap: reduces boundary artifacts at the cost of index size.
