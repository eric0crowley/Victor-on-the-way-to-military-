# Sarbaz Sefr — Agent-Sync Index

Coordinator-friendly entry point for the GitHub collaboration mirror (`docs/agent-sync/`).
**Last Updated (UTC):** `2026-12-21T16:10:00Z`
**Latest Sync Run:** `SYNC-RUN-20261221-01` (`overall_sync_status: BLOCKED` — `DOC-ENG-002`, `DOC-ENG-001` & `DOC-QA-001` `SYNCED` & `PUSHED`; `0` new Drive reports since `SYNC-RUN-20261220-04`; 5 expected records still `NOT_IN_DRIVE`)

## Core Mirror Records

- [Operating Protocol & Security Rules (`README.md`)](./README.md)
- [Central Provenance & Integrity Manifest (`SYNC-MANIFEST.md`)](./SYNC-MANIFEST.md)
- [Append-Only Synchronization Log (`SYNC-LOG.md`)](./SYNC-LOG.md)

## Latest Known Version by Category

| Category | Mirror Directory | Drive Drop Location | Latest Mirrored Version | Availability Status | Sync Status |
|---|---|---|---|---|---|
| Engineering | [`engineering/`](./engineering/) | `My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/` | [`SARBAZ-ENG-002 v01`](./engineering/2026-12-20__SARBAZ-ENG-002__engineering__ui-blockers-and-offline-verification__v01.md) — **UI-01/UI-02/offline fixes (`02c0acc`); READY FOR INDEPENDENT QA (PR #1 unmerged)** *(prior: [`SARBAZ-ENG-001 v01`](./engineering/2026-12-20__SARBAZ-ENG-001__engineering__baseline-audit__v01.md))* | `PROVIDED` | `SYNCED` |
| Independent QA | [`qa/`](./qa/) | `My games/Sarbaz Sefr/02_QA_REPORTS/` *(relocated from `Agent-Sync/`, old empty folder archived)* | [`SARBAZ-QA-001 v01`](./qa/2026-12-20__SARBAZ-QA-001__qa__independent-baseline-audit__v01.md) — **Verdict: WITHHOLD acceptance (`UI-01` Blocker, `UI-02` High, `UX-03` Medium)** | `PROVIDED` | `SYNCED` |
| Task Board | [`task-board/`](./task-board/) | `My games/Sarbaz Sefr/00_PROJECT_CONTROL/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Decisions | [`decisions/`](./decisions/) | `My games/Sarbaz Sefr/00_PROJECT_CONTROL/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Discussions | [`discussions/`](./discussions/) | `My games/Sarbaz Sefr/01_DOCUMENTATION/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |
| Handovers | [`handovers/`](./handovers/) | `My games/Sarbaz Sefr/06_AGENT_SYNC/` | `NONE` | `NOT_IN_DRIVE` | `BLOCKED` |

## Canonical Code & Release References

- **Game source (Single Source of Truth):** GitHub branch `arena/215414f8-victor-on-the-way-to-military` (latest code commit `02c0acc4b1bdab596c90a3736b41fe648df710da`, prior mirror commit `7bce57e00c792bb01cbb2e8255c037364732d1ae`, prior baseline `4156fd8c6093688867ba2dc715b13e5ebfba0445`, PR #1 `OPEN`, unmerged).
- **Approved release artifact (Drive):** `My games/Sarbaz Sefr/04_CURRENT_RELEASE/sarbaz-sefr.html` *(intentionally still on baseline `19f1309f...` until Independent QA approves `02c0acc` and CEO authorizes promotion)*.
- **Existing product docs (outside mirror, untouched):**
  - [`docs/game-review.md`](../game-review.md)
  - [`docs/game-quality-roadmap.md`](../game-quality-roadmap.md)

## Quick Workflow for QA & Engineering

1. **QA** reads code from GitHub (public read-only) and uploads QA reports (`.md`) to `My games/Sarbaz Sefr/02_QA_REPORTS/` in Google Drive.
2. **Engineering** reads QA reports from Drive, uploads Engineering reports to `My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/`, and mirrors approved sanitized copies into `docs/agent-sync/` following [`README.md`](./README.md).
3. **Coordinator** reads `INDEX.md`, `SYNC-MANIFEST.md`, and `SYNC-LOG.md` directly on GitHub.
