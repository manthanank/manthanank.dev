---
title: "eval-gate"
description: "Zero-runtime-dependency LLM & RAG regression harness with deterministic citation grounding, JSON Schema checks, latency/cost budgets, baseline-vs-candidate diff gates, GitHub Action, and self-contained HTML diff viewer."
pubDate: 2026-12-30
tags: ["TypeScript", "AI Engineering", "RAG", "LLM Evaluation", "GitHub Actions", "Open Source"]
github: "https://github.com/manthanank/eval-gate"
featured: true
category: "opensource"
---

## Overview

**eval-gate** brings deterministic, CI-friendly regression testing to LLM prompts and RAG pipelines without relying on flaky or expensive LLM-as-a-judge loops. It ships as a CLI, typed library, composite GitHub Action, and standalone HTML diff viewer (`38.7 kB` tarball, zero runtime dependencies).

## Key Capabilities

- **Deterministic RAG & LLM Scorers**: `citation_grounding` (catches hallucinated `[cite:id]` and positional `[1]` markers plus lexical overlap), `faithfulness_overlap`, `context_recall`, recursive `json_schema` validation, `exact_match`, `contains`, `not_contains`, `regex`, `latency_budget`, and `cost_budget`.
- **Pluggable Adapters**: Offline `mock` fixture replay, `gemini` REST (`x-goog-api-key` header), `openai-compat` (`/v1/chat/completions`), and generic `http` POST endpoints.
- **Integer Micro-USD & INR Cost Accounting**: Tracks prompt/completion token deltas cleanly with zero floating-point drift.
- **PR Regression Gates**: Fails CI (exit `1`) on pass-rate drops, score drops, per-scorer regressions, p95 latency spikes, cost increases, new failures, or hallucinated citations.
- **Self-Contained HTML Diff Viewer**: Zero-CDN interactive report with inline SVG bar charts, filter pills, live search, expandable side-by-side baseline vs candidate panes, and XSS-safe JSON embedding served on `127.0.0.1` with strict CSP.

## CI Integration

Includes a composite `action.yml` that writes Markdown comparison tables to `$GITHUB_STEP_SUMMARY`, uploads HTML/JSON/Markdown diff artifacts, and blocks failing pull requests automatically.
