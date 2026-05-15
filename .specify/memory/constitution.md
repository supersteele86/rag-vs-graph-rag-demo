<!--
Sync Impact Report
==================
Version change: (uninitialized template) -> 1.0.0
Bump rationale: Initial ratification of the constitution; all placeholders
replaced with concrete principles tailored to a small RAG vs Graph RAG demo.

Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Side-by-Side Comparability (NON-NEGOTIABLE)
  - [PRINCIPLE_2_NAME] -> II. Demo-Scale Simplicity
  - [PRINCIPLE_3_NAME] -> III. Reproducibility
  - [PRINCIPLE_4_NAME] -> IV. Transparent Observability
  - [PRINCIPLE_5_NAME] -> V. Documented Quickstart

Added sections:
  - Demo Scope Constraints (replaces [SECTION_2_NAME])
  - Development Workflow & Quality Gates (replaces [SECTION_3_NAME])
  - Governance (filled in)

Removed sections: none

Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (generic Constitution Check gate; no
       principle-specific edits required)
  - ✅ .specify/templates/spec-template.md (no constitution-specific references)
  - ✅ .specify/templates/tasks-template.md (task categories already compatible
       with observability + simplicity principles)
  - ✅ .specify/templates/checklist-template.md (generic; no edits required)
  - ⚠ README.md (not present in repository; deferred — will be authored as part
       of Principle V "Documented Quickstart" during first feature)

Follow-up TODOs:
  - TODO(README): Author top-level README.md with quickstart + demo comparison
    instructions when the first feature lands.
-->

# RAG vs Graph RAG Demo Constitution

## Core Principles

### I. Side-by-Side Comparability (NON-NEGOTIABLE)

The project's sole purpose is to make the differences between classical
Retrieval-Augmented Generation (RAG) and Graph RAG observable on the same
inputs. Therefore:

- Both pipelines MUST accept the same corpus and the same user queries through
  a shared interface.
- Each query MUST produce a comparable, side-by-side result (answer, retrieved
  context, and any traversal/graph evidence where applicable).
- New features MUST land in both pipelines, or be explicitly scoped as
  baseline-only / graph-only with rationale recorded in the spec.

Rationale: The demo loses its meaning if the two approaches cannot be compared
on identical conditions; symmetry is the product.

### II. Demo-Scale Simplicity

This is a small demo, not a production system. Therefore:

- Prefer a single repository, single runtime, and the minimum number of
  services required to run both pipelines locally.
- New dependencies, services, or infrastructure MUST be justified against a
  simpler alternative in the plan's Complexity Tracking section.
- Optimizations for scale, multi-tenancy, or hardening are out of scope unless
  they are the subject of the demo itself.

Rationale: Audience comprehension is the primary deliverable; complexity that
does not illuminate the RAG vs Graph RAG contrast is waste.

### III. Reproducibility

A demo nobody else can run is not a demo. Therefore:

- The repository MUST pin language and dependency versions (e.g., lockfile,
  `requirements.txt` with versions, or equivalent).
- The corpus, sample queries, and any embedding/graph build steps MUST be
  reproducible from committed scripts or commands; ad-hoc manual steps are
  prohibited.
- Required external services (LLM provider, vector store, graph store) MUST be
  configured via environment variables documented in the quickstart, with at
  least one fully local or free-tier path described.

Rationale: Reproducibility is what turns a slide into a demo.

### IV. Transparent Observability

The value of comparing RAG and Graph RAG is in seeing *why* each answer was
produced. Therefore:

- Each pipeline MUST surface, per query: the retrieved chunks / nodes / edges,
  any rewritten queries, the final prompt sent to the LLM, and the raw LLM
  response.
- Logs MUST be human-readable and emitted to stdout/stderr by default;
  structured logging is encouraged but not required at this scale.
- Secrets (API keys) MUST NOT be logged.

Rationale: The teaching moment lives in the intermediate state, not just the
final answer.

### V. Documented Quickstart

Anyone cloning the repository MUST be able to run both pipelines and reproduce
the comparison from a single, current document (the project's README and/or
the per-feature `quickstart.md`). The quickstart MUST cover: prerequisites,
environment configuration, corpus ingestion, running a query against each
pipeline, and interpreting the side-by-side output.

Rationale: Undocumented demos do not survive contact with an audience.

## Demo Scope Constraints

- **Audience**: Engineers and technical stakeholders evaluating RAG vs Graph
  RAG; not end users.
- **Scale**: Single-machine, single-user execution; corpus sized to run on a
  laptop in minutes, not hours.
- **Out of scope**: Authentication, multi-tenancy, horizontal scaling,
  production deployment, fine-tuning of base models, and UI polish beyond what
  is needed to read the side-by-side output.
- **Allowed tech**: Python or TypeScript runtime; any embedding model, vector
  store, and graph store may be chosen, provided Principles II and III are
  satisfied. Changes to the chosen stack require a constitution amendment or
  documented exception in the feature plan.

## Development Workflow & Quality Gates

- **Spec-first**: New behavior MUST originate from a `/speckit.specify`
  feature spec before implementation work begins.
- **Plan gate**: The Constitution Check section of `plan-template.md` MUST be
  passed before Phase 0 research and re-checked after Phase 1 design. Any
  violation MUST appear in Complexity Tracking with justification.
- **Tests**: Automated tests are OPTIONAL for this demo and SHOULD be added
  only when they protect the comparison's integrity (e.g., a regression test
  that both pipelines return non-empty answers for the canonical query set).
- **Reviews**: Changes MUST be reviewable as a single PR per feature; PR
  descriptions MUST state which principles are touched and how compliance was
  verified.
- **Commits**: Commit after each logical task; do not bundle pipeline-A and
  pipeline-B changes into a single commit unless they are inherently coupled.

## Governance

- This constitution supersedes ad-hoc conventions for this repository.
- Amendments require: (1) a PR that updates this file, (2) a Sync Impact
  Report at the top of this file, and (3) updates to any dependent templates
  in `.specify/templates/` that are affected.
- **Versioning policy** (semantic):
  - MAJOR: Removing or redefining a principle in a backward-incompatible way.
  - MINOR: Adding a new principle or materially expanding an existing one.
  - PATCH: Wording, clarification, or non-semantic refinements.
- **Compliance review**: Every PR description MUST confirm that the change
  preserves Principle I (Side-by-Side Comparability) or explicitly scopes the
  exception.
- Runtime development guidance lives in the project README (see Principle V);
  when README and constitution conflict, the constitution wins.

**Version**: 1.0.0 | **Ratified**: 2026-05-14 | **Last Amended**: 2026-05-14
