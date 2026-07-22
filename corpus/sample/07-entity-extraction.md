# Entity Extraction

Entity extraction (also called Named Entity Recognition, or NER) identifies and classifies entities in text.

## Types of Entities

- **Person**: Names of individuals.
- **Organization**: Companies, institutions.
- **Location**: Places and geographic regions.
- **Concept / Noun Phrase**: Abstract concepts relevant to the domain.

## Deterministic Extraction

Deterministic extraction uses rule-based or statistical NLP models that produce reproducible output for the same input. The `compromise` JavaScript library uses a statistical model for noun-phrase extraction — fast, dependency-free, and runs in-process.

## LLM-Based Extraction

An LLM can be prompted to extract entities and relations from text. This produces richer, more accurate results but requires a language model at ingest time.

## Entity Normalization

Raw extractions often produce variants of the same entity (e.g., "RAG", "Retrieval-Augmented Generation", "retrieval augmented generation"). Normalization (lemmatization, lowercasing, deduplication) is applied to merge these into canonical node labels.

## Importance for Graph RAG

The quality of entity extraction is the primary determinant of Graph RAG retrieval quality. Poor extraction leads to sparse or fragmented graphs and poor retrieval coverage.
