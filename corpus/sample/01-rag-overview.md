# Retrieval-Augmented Generation (RAG)

Retrieval-Augmented Generation (RAG) is a technique that combines a retrieval step with a generative language model to produce grounded, factual answers from a corpus of documents.

## How RAG Works

1. A user submits a natural-language query.
2. The query is encoded into a dense vector embedding using a model such as all-MiniLM-L6-v2.
3. The embedding is compared against a pre-built vector index using cosine similarity.
4. The top-k most similar document chunks are retrieved.
5. The retrieved chunks are provided as context to a language model.
6. The language model generates an answer grounded in the retrieved context.

## Advantages

- Reduces hallucination by grounding answers in retrieved documents.
- Works well for open-domain question answering.
- Does not require fine-tuning the language model on domain data.

## Limitations

- Retrieval quality depends heavily on embedding model quality.
- Flat chunk retrieval may miss relational or multi-hop information.
- Context window limits constrain how much retrieved text can be passed to the model.
