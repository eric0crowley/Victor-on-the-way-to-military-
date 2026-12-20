# Sarbaz Sefr — Agent-Sync Index

Coordinator-friendly entry point for the GitHub collaboration mirror (`docs/agent-sync/`).
**Last Updated (UTC):** `2026-12-20T20:11:54Z`
**Latest Sync Run:** `SYNC-RUN-20261220-02` (`overall_sync_status: BLOCKED` — `SARBAZ-QA-001` v01 `SYNCED`; 6 other expected records still `NOT_IN_DRIVE`)

## Core Mirror Records

- [Operating Protocol & Security Rules (`README.md`)](./README.md)
- [Central Provenance & Integrity Manifest (`SYNC-MANIFEST.md`)](./SYNC-MANIFEST.md)
- [Append-Only Synchronization Log (`SYNC-LOG.md`)](./SYNC-LOG.md)

## Latest Known Version by Category

| Category | Mirror Directory | Drive Drop Location | Latest Mirrored Version | Availability Status | Sync Status |
|---|---|---|---|---|---|
| Engineering | [`engineering/`](./engineering/) | `My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/` | `NONE` (`SARBAZ-ENG-001` chat-only) | `NOT_IN_DRIVE` | `BLOCKED` |
| Independent QA | [`qa/`](./qa/) | `My games/Sarbaz Sefr/02_QA_REPORTS/` *(note: v01 mirrored from `Agent-Sync/`)* | [`SARBAZ-QA-001 v01`](./qa/2026-12-20__SARBAZ-QA-001__qa__independent-baseline-audit__v01.md) — **Verdict: WITHHOLD acceptance (`UI-01` Blocker, `UI-02` High, `UX-03` Medium)** | `PROVIDED` | `SYNCED` |
| Task Board | [`task-board/`](./task-board/) | `My games/Sarbaz Sefr/00_PROJECT_CONTROL/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Decisions | [`decisions/`](./decisions/) | `My games/Sarbaz Sefr/00_PROJECT_CONTROL/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Discussions | [`discussions/`](./discussions/) | `My games/Sarbaz Sefr/01_DOCUMENTATION/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Handovers | [`handovers/`](./handovers/) | `My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |

## Canonical Code & Release References

- **Game source (Single Source of Truth):** GitHub branch `arena/215414f8-victor-on-the-way-to-military` (game source base HEAD `4156fd8c6093688867ba2dc715b13e5ebfba0445`, PR #1 `OPEN`, unmerged).
- **Approved release artifact (Drive):** `My games/Sarbaz Sefr/04_CURRENT_RELEASE/sarbaz-sefr.html` (SHA-256 matches `public/sarbaz-sefr.html`).
- **Existing product docs (outside mirror, untouched):**
  - [`docs/game-review.md`](../game-review.md)
  - [`docs/game-quality-roadmap.md`](../game-quality-roadmap.md)

## Quick Workflow for QA & Engineering

1. **QA** reads code from GitHub (public read-only) and uploads QA reports (`.md`) to `My games/Sarbaz Sefr/02_QA_REPORTS/` in Google Drive.
2. **Engineering** reads QA reports from Drive, uploads Engineering reports to `My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/`, and mirrors approved sanitized copies into `docs/agent-sync/` following [`README.md`](./README.md).
3. **Coordinator** reads `INDEX.md`, `SYNC-MANIFEST.md`, and `SYNC-LOG.md` directly on GitHub.
