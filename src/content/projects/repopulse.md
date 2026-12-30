---
title: "repopulse"
description: "Zero-runtime-dependency CLI and stdio MCP server for local git repo hygiene, GitHub account audits, SSRF-safe live-demo URL probing, and ranked resume-highlight generation."
pubDate: 2026-12-30
tags: ["TypeScript", "MCP", "CLI", "GitHub", "Developer Tools", "Open Source"]
github: "https://github.com/manthanank/repopulse"
featured: true
category: "opensource"
---

## Overview

**repopulse** automates portfolio and workspace hygiene across local git clones and GitHub accounts (`25.5 kB` tarball, zero runtime dependencies), exposed both as a CLI tool and a read-only **Model Context Protocol (MCP)** server over stdio.

## Key Capabilities

- **Local Workspace Scanner (`scan`)**: Uses `execFileSync("git", ..., { shell: false })` to flag dirty worktrees, unpushed commits, missing `README.md`/`LICENSE`/`.gitignore`/CI, stale commits, duplicate `-v2` clusters, name typos, and oversized `.git` directories.
- **GitHub Account Auditor (`audit`)**: Supports both live `gh` CLI queries and offline `--from-json` input (with UTF-8 BOM stripping), ranking public non-fork repos as resume highlights while surfacing missing metadata and duplicate variants.
- **SSRF-Safe Live URL Prober (`probe`)**: Concurrently checks public `http`/`https` demo URLs, blocks loopback/RFC1918/link-local/metadata hosts by default, and detects Vercel/Netlify/GitHub Pages error pages (`DEPLOYMENT_NOT_FOUND`, `Site Not Found`).
- **Stdio MCP Server (`mcp`)**: Implements JSON-RPC 2.0 (`protocolVersion: "2024-11-05"`) exposing `scan_local_projects`, `audit_github_account`, `probe_live_urls`, and `generate_hygiene_markdown`.
