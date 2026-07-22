# LLM Context Windows

The context window is the maximum number of tokens a language model can process in a single forward pass, including both the prompt and the generated response.

## Why Context Windows Matter for RAG

RAG systems must fit retrieved context plus the user query into the model's context window. If retrieved chunks are too numerous or too long, they must be truncated or summarized.

## Context Window Sizes

- GPT-3.5 Turbo: 16,385 tokens
- GPT-4 Turbo: 128,000 tokens
- Claude 3.5 Sonnet: 200,000 tokens
- Llama 3.1 8B: 128,000 tokens

## Lost in the Middle

Research shows that language models tend to use information at the beginning and end of a long context more effectively than information in the middle. This "lost in the middle" phenomenon affects RAG accuracy when many chunks are retrieved.

## Strategies to Handle Context Limits

- Reduce top-k retrieved chunks.
- Summarize retrieved chunks before passing them to the model.
- Use a reranker to select the most relevant subset of retrieved chunks.
- Use a model with a larger context window.
