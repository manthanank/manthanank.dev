---
title: "bharat-saas-kit"
description: "Zero-runtime-dependency TypeScript monorepo for India-first multi-tenant SaaS: integer-paise INR/GST math, deterministic IST scheduling, crypto/nonces/geofence, exact-amount UPI webhooks, WhatsApp outbox, role-gated state machines, and Postgres/Supabase RLS."
pubDate: 2026-12-30
tags: ["TypeScript", "PostgreSQL", "Supabase", "UPI", "WhatsApp", "Open Source"]
github: "https://github.com/manthanank/bharat-saas-kit"
featured: true
category: "opensource"
---

## Overview

**bharat-saas-kit** consolidates recurring production infrastructure patterns across multi-tenant India-first SaaS applications into **7 zero-runtime-dependency npm workspace packages** (`4.5 kB`–`11.4 kB` each) backed by live PostgreSQL 16 Row-Level Security integration tests in GitHub Actions.

## Included Packages

- **`@bharat-saas-kit/money`**: Integer-paise INR formatting (`en-IN` lakh/crore grouping), strict decimal-string rupee parsing with zero floating-point drift, exclusive/inclusive GST with exact CGST + SGST split, and CSV formula-injection escaping.
- **`@bharat-saas-kit/ist`**: Pure epoch `Asia/Kolkata` (UTC+05:30) helpers immune to host timezone quirks — business dates, overnight/same-day quiet hours, store operating hours, T-3d/T-1d reminders, and countdowns.
- **`@bharat-saas-kit/crypto`**: Case-sensitive constant-time Base64/hex comparisons, `scrypt` password and PIN hashing, rotating HMAC QR/table nonces (distinguishing expired vs forged), AES-256-GCM PII encryption with keyring rotation, E.164 blind indexing, rate limiting, and Haversine geofencing.
- **`@bharat-saas-kit/upi`**: NPCI exact-amount UPI intent URI (`mode=02`), Razorpay QR and Cashfree request builders, and fail-closed raw-body HMAC-SHA256 webhook verification (case-sensitive Cashfree Base64 + replay-protected demo mode disabled by default).
- **`@bharat-saas-kit/whatsapp`**: Meta Cloud API `X-Hub-Signature-256` verification, extensible two-way command parser (`YES`/`SKIP`), opt-in-guarded `wa.me` fallback links, and quiet-hours-aware HMAC-signed durable outbox with backoff and DLQ transitions.
- **`@bharat-saas-kit/state`**: Role-gated declarative state-machine engine, KDS order and human-approval workflow presets, and atomic in-memory IST daily token queue simulator.
- **`@bharat-saas-kit/pg-rls`**: Hardened SQL migrations supporting both Supabase JWT and vanilla Postgres `SET LOCAL` GUCs, `FORCE ROW LEVEL SECURITY`, non-recursive role helpers, `security_invoker = true` views hiding `upi_vpa`, `FOR UPDATE SKIP LOCKED` outbox claiming, and `withRlsContext()`.

## Verification

- **32/32 unit tests** passing across all 7 workspace suites using strict TypeScript (`noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`).
- **Live PostgreSQL 16 CI job** executing all 3 migrations and `verify_rls.sql` against a `postgres:16-alpine` service container.
